import "server-only";
import type { z } from "zod";
import { requireAdmin, type AdminSession } from "@/server/auth/session";
import { badRequest, HttpError } from "@/server/errors";
import { recordResponseTime } from "@/server/timing";

/** Far more than any form here sends. Files go to R2, not through the API. */
const MAX_BODY_BYTES = 100 * 1024;

type Params = Record<string, string>;
type RouteArgs = { params: Promise<Params> };
type Result = Response | object | null | void;

interface PublicContext {
  request: Request;
  params: Params;
}
interface AdminContext extends PublicContext {
  admin: AdminSession;
}

export type RouteHandler = ((request: Request, args: RouteArgs) => Promise<Response>) & {
  /** Read by tests/routes.test.ts, which fails if a route skips the wrappers. */
  access: "public" | "admin";
};

/**
 * Next.js leaves every route open by default. So every
 * handler under src/app/api must be built by one of these two functions.
 *
 * A handler returns a plain value (sent as JSON with `status`), or a Response.
 */
export function publicRoute(
  handler: (context: PublicContext) => Promise<Result>,
  status = 200,
): RouteHandler {
  return wrap("public", status, handler);
}

export function adminRoute(
  handler: (context: AdminContext) => Promise<Result>,
  status = 200,
): RouteHandler {
  return wrap("admin", status, async (context) =>
    handler({ ...context, admin: await requireAdmin(context.request.headers) }),
  );
}

function wrap(
  access: RouteHandler["access"],
  status: number,
  handler: (context: PublicContext) => Promise<Result>,
): RouteHandler {
  const route = async (request: Request, args: RouteArgs) => {
    const started = performance.now();
    try {
      assertSameOrigin(request);
      const result = await handler({ request, params: (await args?.params) ?? {} });
      const response =
        result instanceof Response
          ? result
          : status === 204
            ? new Response(null, { status })
            : Response.json(result ?? null, { status });
      // Admin answers can hold visitors' messages, so no browser or proxy keeps them.
      if (access === "admin") response.headers.set("Cache-Control", "no-store");
      if (response.ok) recordResponseTime(request, performance.now() - started);
      return response;
    } catch (error) {
      return errorResponse(error, request);
    }
  };
  return Object.assign(route, { access });
}

/**
 * Refuses writes sent by another website. Browsers always send Origin on these
 * methods; tools such as curl do not, and they carry no visitor's cookies.
 */
function assertSameOrigin(request: Request) {
  if (request.method === "GET" || request.method === "HEAD") return;
  const origin = request.headers.get("origin");
  if (!origin) return;

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!URL.canParse(origin) || new URL(origin).host !== host) {
    throw new HttpError(403, "Cross-site requests are not allowed");
  }
}

/** The error body the admin client already reads: see AdminApiError. */
export function errorResponse(error: unknown, request: Request): Response {
  const url = new URL(request.url);
  const known = error instanceof HttpError;
  if (!known) console.error(`Unhandled: ${request.method} ${url.pathname}`, error);

  const statusCode = known ? error.status : 500;
  return Response.json(
    {
      statusCode,
      message: known ? error.messages : "Internal server error",
      error: known ? error.name : "InternalServerError",
      path: url.pathname + url.search,
      timestamp: new Date().toISOString(),
    },
    { status: statusCode, headers: known ? error.headers : undefined },
  );
}

/** Validates a value, turning every problem into one readable 400 message. */
export function parse<T extends z.ZodType>(schema: T, value: unknown): z.output<T> {
  const result = schema.safeParse(value, { error: describe });
  if (result.success) return result.data;

  throw badRequest(
    result.error.issues.flatMap((issue) =>
      issue.code === "unrecognized_keys"
        ? issue.keys.map((key) => `property ${key} should not exist`)
        : issue.message,
    ),
  );
}

/** Full sentences, since the admin shows them as they are. */
const describe: z.core.$ZodErrorMap = (issue) => {
  const path = issue.path ?? [];
  const field =
    typeof path.at(-1) === "number"
      ? `each value in ${String(path.at(-2))}`
      : String(path.at(-1) ?? "body");

  if (issue.code === "invalid_type") {
    const kind =
      { int: "an integer number", number: "an integer number", array: "an array", boolean: "a boolean value" }[
        issue.expected as string
      ] ?? `a ${issue.expected}`;
    return `${field} must be ${kind}`;
  }
  if (issue.code === "invalid_value") {
    return `${field} must be one of the following values: ${issue.values.join(", ")}`;
  }
  if (issue.code === "too_small" || issue.code === "too_big") {
    const small = issue.code === "too_small";
    const bound = small ? issue.minimum : issue.maximum;
    if (issue.origin === "string") {
      return `${field} must be ${small ? "longer" : "shorter"} than or equal to ${bound} characters`;
    }
    if (issue.origin === "array") {
      return `${field} must contain ${small ? "at least" : "no more than"} ${bound} elements`;
    }
    return `${field} must not be ${small ? "less" : "greater"} than ${bound}`;
  }
  return `${field} is not valid`;
};

/** Reads and validates a JSON body. An empty body counts as `{}`. */
export async function readBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.output<T>> {
  const tooLarge = () => new HttpError(413, "request entity too large");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) throw tooLarge();

  const text = await request.text();
  if (Buffer.byteLength(text) > MAX_BODY_BYTES) throw tooLarge();
  if (!text) return parse(schema, {});

  // Requiring JSON also stops a plain HTML form on another site from posting here.
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    throw badRequest("Content-Type must be application/json");
  }

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw badRequest("Request body is not valid JSON");
  }
  return parse(schema, body);
}
