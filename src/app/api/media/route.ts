import { adminRoute, parse, readBody } from "@/server/http";
import { mediaFilterSchema, registerSchema } from "@/server/schemas/media";
import { listMedia, registerMedia } from "@/server/services/media";

export const GET = adminRoute(async ({ request }) => {
  const kind = new URL(request.url).searchParams.get("kind") || undefined;
  return listMedia(parse(mediaFilterSchema, { kind }));
});

export const POST = adminRoute(
  async ({ request }) => registerMedia(await readBody(request, registerSchema)),
  201,
);
