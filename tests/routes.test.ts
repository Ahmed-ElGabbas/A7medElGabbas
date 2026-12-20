import { globSync } from "node:fs";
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
  "GET /api/resume",
  // Asks for CRON_SECRET instead of a session: see tests/dashboard.test.ts.
  "GET /api/cron/uptime",
]);

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;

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
