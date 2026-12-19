import { SignJWT } from "jose";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { notFound } from "@/server/errors";
import { adminRoute, publicRoute, readBody } from "@/server/http";

const findUnique = vi.hoisted(() => vi.fn());
vi.mock("@/server/db", () => ({ db: () => ({ adminUser: { findUnique } }) }));

const SECRET = "test-secret-that-is-only-used-here";
const args = { params: Promise.resolve({}) };
const call = (init: RequestInit = {}) =>
  new Request("http://site.test/api/thing?a=1", { method: "POST", ...init });
const json = (body: unknown) =>
  call({ headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

const token = (claims: object, secret = SECRET, expires = "1h") =>
  new SignJWT({ email: "owner@example.com", type: "access", ver: 3, ...claims })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("admin-1")
    .setExpirationTime(expires)
    .sign(new TextEncoder().encode(secret));

beforeEach(() => {
  vi.stubEnv("JWT_SECRET", SECRET);
  findUnique.mockReset().mockResolvedValue({ email: "owner@example.com", tokenVersion: 3 });
});

describe("adminRoute", () => {
  const route = adminRoute(async ({ admin }) => admin);
  const withCookie = (value: string) =>
    route(call({ headers: { cookie: `a=1; portfolio_access_token=${value}` } }), args);

  it("accepts a valid session from a cookie or a Bearer header", async () => {
    const value = await token({});
    const bearer = await route(call({ headers: { authorization: `Bearer ${value}` } }), args);
    for (const response of [await withCookie(value), bearer]) {
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ sub: "admin-1", email: "owner@example.com" });
    }
  });

  it.each([
    ["signed with another secret", () => token({}, "some-other-secret-entirely-here")],
    ["expired", () => token({}, SECRET, "-1m")],
    ["a refresh token", () => token({ type: "refresh" })],
    ["issued before a password change", () => token({ ver: 2 })],
    ["malformed", async () => "nonsense"],
  ])("refuses a token that is %s", async (_, make) => {
    expect((await withCookie(await make())).status).toBe(401);
  });

  it("refuses a deleted admin", async () => {
    findUnique.mockResolvedValue(null);
    expect((await withCookie(await token({}))).status).toBe(401);
  });
});

describe("errors", () => {
  it("answers errors in the shape the admin reads", async () => {
    const response = await publicRoute(async () => {
      throw notFound("No such thing");
    })(call(), args);
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      statusCode: 404,
      message: "No such thing",
      error: "NotFoundException",
      path: "/api/thing?a=1",
      timestamp: expect.any(String),
    });
  });

  it("hides the details of an unexpected error", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await publicRoute(async () => {
      throw new Error("password=hunter2");
    })(call(), args);
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("hunter2");
    expect(log).toHaveBeenCalled();
  });
});

describe("requests", () => {
  const schema = z.strictObject({ name: z.string().trim().min(1) });
  const route = publicRoute(async ({ request }) => readBody(request, schema), 201);

  it("validates and trims the body", async () => {
    const response = await route(json({ name: "  Ahmed " }), args);
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ name: "Ahmed" });
  });

  it.each([
    ["an unknown field", json({ name: "a", role: "x" }), 400],
    ["a missing field", call(), 400],
    ["broken JSON", call({ headers: { "content-type": "application/json" }, body: "{" }), 400],
    ["a form post", call({ body: new URLSearchParams({ name: "a" }) }), 400],
    ["an oversized body", json({ name: "a".repeat(101 * 1024) }), 413],
  ])("refuses %s", async (_, request, status) => {
    expect((await route(request, args)).status).toBe(status);
  });

  it("refuses writes from another site and allows its own", async () => {
    const ok = publicRoute(async () => ({}));
    const from = (origin: string) => call({ headers: { origin, host: "site.test" } });
    expect((await ok(from("https://evil.test"), args)).status).toBe(403);
    expect((await ok(from("null"), args)).status).toBe(403);
    expect((await ok(from("https://site.test"), args)).status).toBe(200);
  });

  it("sends 204 without a body", async () => {
    const response = await publicRoute(async () => undefined, 204)(call(), args);
    expect(response.status).toBe(204);
    expect(await response.text()).toBe("");
  });
});
