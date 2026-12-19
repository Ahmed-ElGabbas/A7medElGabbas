import { existsSync, globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { RouteHandler } from "@/server/http";

/** Every endpoint that answers without a session. Anything else must be admin. */
const PUBLIC = new Set([
  "GET /api/health",
  "POST /api/auth/login",
  "POST /api/auth/refresh",
  "POST /api/auth/logout",
  "GET /api/site-config",
  "GET /api/section-meta",
  "GET /api/section-meta/[key]",
  "GET /api/nav-items",
  "GET /api/nav-items/[id]",
  "GET /api/stats",
  "GET /api/stats/[id]",
  "GET /api/about",
  "GET /api/about/quick-facts",
  "GET /api/skills",
  "GET /api/ticker-skills",
  "GET /api/experience",
  "GET /api/projects",
  "GET /api/projects/categories",
  "GET /api/projects/[id]",
  "GET /api/certificates",
  "GET /api/certificates/categories",
  "GET /api/certificates/[id]",
  "GET /api/certificates/stats",
  "GET /api/certificates/issuing-organizations",
  "GET /api/media/status",
  "POST /api/contact",
]);

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;
const normalise = (path: string) => path.replace(/\[\w+\]|:\w+/g, ":x");

const routes = globSync("src/app/api/**/route.ts").map((file) => {
  const path = file.replaceAll("\\", "/");
  return { module: `../${path}`, url: path.slice("src/app".length, -"/route.ts".length) };
});

const loaded = await Promise.all(
  routes.map(async ({ module, url }) => ({
    url,
    handlers: (await import(/* @vite-ignore */ module)) as Record<string, RouteHandler | undefined>,
  })),
);

describe("access", () => {
  for (const { url, handlers } of loaded) {
    for (const method of METHODS) {
      const handler = handlers[method];
      if (!handler) continue;
      const name = `${method} ${url}`;

      it(`${name} is ${PUBLIC.has(name) ? "public" : "admin only"}`, async () => {
        expect(handler.access).toBe(PUBLIC.has(name) ? "public" : "admin");
        if (PUBLIC.has(name)) return;

        const response = await handler(new Request(`http://localhost${url}`, { method }), {
          params: Promise.resolve({}),
        });
        expect(response.status).toBe(401);
      });
    }
  }
});

describe("routing", () => {
  const { rewrites } = JSON.parse(readFileSync("vercel.json", "utf8")) as {
    rewrites: { source: string; destination: { service: string } }[];
  };
  const serviceFor = (url: string) =>
    rewrites.find(({ source }) => new RegExp(`^${source}$`).test(url))?.destination.service;

  it.each(routes.map((route) => route.url))("Vercel sends %s to the site", (url) => {
    expect(serviceFor(url.replace(/\[\w+\]/g, "x"))).toBe("web");
  });

  // A path Vercel sends to the site must answer every method NestJS had for it:
  // a missing one would be a 404 or 405 instead of falling through to NestJS.
  it.skipIf(!existsSync("backend"))("no endpoint is lost between the two backends", () => {
    const have = new Set(
      loaded.flatMap(({ url, handlers }) =>
        METHODS.filter((method) => handlers[method]).map((m) => `${m} ${normalise(url)}`),
      ),
    );
    const served = new Set(routes.map((route) => normalise(route.url)));
    const endpoints = nestEndpoints();
    expect(endpoints).toHaveLength(92);

    const lost = endpoints.filter(({ method, url }) => {
      const onSite = serviceFor(url.replace(/:\w+/g, "x")) === "web" || served.has(normalise(url));
      return onSite && !have.has(`${method} ${normalise(url)}`);
    });
    expect(lost).toEqual([]);
  });
});

function nestEndpoints() {
  return globSync("backend/src/**/*.controller.ts").flatMap((file) => {
    const source = readFileSync(file, "utf8");
    const base = /^@Controller\((?:['"](.*)['"])?\)/m.exec(source)?.[1] ?? "";
    return [...source.matchAll(/^\s+@(Get|Post|Patch|Put|Delete)\((?:['"](.*)['"])?\)/gm)].map(
      ([, method, path]) => ({
        method: method.toUpperCase(),
        url: ["/api", base, path].filter(Boolean).join("/"),
      }),
    );
  });
}
