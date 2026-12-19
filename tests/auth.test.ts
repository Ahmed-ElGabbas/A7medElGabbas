import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as loginRoute } from "@/app/api/auth/login/route";
import { POST as logoutRoute } from "@/app/api/auth/logout/route";
import { PATCH as passwordRoute } from "@/app/api/auth/password/route";
import { POST as refreshRoute } from "@/app/api/auth/refresh/route";
import { proxy } from "@/proxy";
import { issueTokens, readToken } from "@/server/auth/tokens";
import { DUMMY_HASH } from "@/server/services/auth";

const { findUnique, update } = vi.hoisted(() => ({ findUnique: vi.fn(), update: vi.fn() }));
vi.mock("@/server/db", () => ({ db: () => ({ adminUser: { findUnique, update } }) }));

const PASSWORD = "correct horse battery";
const passwordHash = bcrypt.hashSync(PASSWORD, 4);
const account = { id: "admin-1", email: "owner@example.com", passwordHash, tokenVersion: 3 };
const args = { params: Promise.resolve({}) };

let visitor = 0;
let ip: string;
beforeEach(() => {
  vi.stubEnv("JWT_SECRET", "access-secret-for-tests-only");
  vi.stubEnv("JWT_REFRESH_SECRET", "refresh-secret-for-tests-only");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  findUnique.mockReset().mockImplementation(async ({ where }) =>
    where.email === account.email || where.id === account.id ? account : null,
  );
  update.mockReset().mockResolvedValue({ ...account, tokenVersion: 4 });
  ip = `10.0.0.${++visitor}`;
});

const send = (url: string, body?: unknown, cookie = "", method = "POST") =>
  new Request(`http://site.test${url}`, {
    method,
    headers: { "content-type": "application/json", "x-real-ip": ip, cookie },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const signIn = (password: string, email = account.email) =>
  loginRoute(send("/api/auth/login", { email, password }), args);
const cookieNames = (response: Response) =>
  response.headers.getSetCookie().map((cookie) => cookie.split("=")[0]);
const BOTH = ["portfolio_access_token", "portfolio_refresh_token"];

describe("login", () => {
  it("sets both cookies, out of reach of scripts", async () => {
    const response = await signIn(PASSWORD, "Owner@Example.com");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ admin: { id: "admin-1", email: account.email } });
    expect(cookieNames(response)).toEqual(BOTH);
    for (const cookie of response.headers.getSetCookie()) {
      expect(cookie).toMatch(/HttpOnly/i);
      expect(cookie).toMatch(/SameSite=lax/i);
    }
  });

  it("answers the same for a wrong password and an unknown email", async () => {
    const wrong = await signIn("nope");
    const unknown = await signIn("nope", "nobody@example.com");
    expect([wrong.status, unknown.status]).toEqual([401, 401]);
    expect((await wrong.json()).message).toBe((await unknown.json()).message);
  });

  it("checks unknown emails against a hash bcrypt really computes", () => {
    expect(DUMMY_HASH).toHaveLength(60);
    expect(bcrypt.getRounds(DUMMY_HASH)).toBe(12);
  });

  it("refuses the sixth wrong password, even when the next one is right", async () => {
    for (let i = 0; i < 5; i++) expect((await signIn("nope")).status).toBe(401);
    const blocked = await signIn(PASSWORD);
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);

    ip = "10.9.9.9";
    expect((await signIn(PASSWORD)).status).toBe(200);
  });

  it("forgets earlier mistakes after signing in", async () => {
    for (let round = 0; round < 3; round++) {
      for (let i = 0; i < 4; i++) await signIn("nope");
      expect((await signIn(PASSWORD)).status).toBe(200);
    }
  });

  it("keeps a limit when Redis does not answer", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "http://127.0.0.1:1");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.resetModules();
    const { POST } = await import("@/app/api/auth/login/route");
    const statuses = [];
    for (let i = 0; i < 6; i++) {
      const body = { email: account.email, password: "nope" };
      statuses.push((await POST(send("/api/auth/login", body), args)).status);
    }
    expect(statuses).toEqual([401, 401, 401, 401, 401, 429]);
    vi.unstubAllEnvs();
  }, 20_000);
});

describe("refresh", () => {
  it("sends a new access cookie as well as a new refresh cookie", async () => {
    const { refreshToken } = await issueTokens(account);
    const response = await refreshRoute(
      send("/api/auth/refresh", undefined, `portfolio_refresh_token=${refreshToken}`),
      args,
    );
    expect(response.status).toBe(200);
    expect(cookieNames(response)).toEqual(BOTH);
  });

  it.each([
    ["missing", async () => ""],
    ["an access token", async () => (await issueTokens(account)).accessToken],
    ["from before a password change", async () =>
      (await issueTokens({ ...account, tokenVersion: 2 })).refreshToken],
  ])("refuses a token that is %s", async (_, make) => {
    const cookie = `portfolio_refresh_token=${await make()}`;
    const response = await refreshRoute(send("/api/auth/refresh", undefined, cookie), args);
    expect(response.status).toBe(401);
    expect(cookieNames(response)).toEqual([]);
  });
});

describe("proxy", () => {
  const visit = (path: string, cookie = "") =>
    proxy(new NextRequest(`http://site.test${path}`, { headers: { cookie } }));

  it("renews an expired session and shows the page the new token", async () => {
    const { refreshToken } = await issueTokens(account);
    const response = await visit("/admin/projects", `portfolio_refresh_token=${refreshToken}`);
    expect(response.headers.get("location")).toBeNull();
    expect(cookieNames(response)).toEqual(BOTH);

    const forwarded = response.headers.get("x-middleware-request-cookie") ?? "";
    const token = /portfolio_access_token=([^;]+)/.exec(forwarded)?.[1];
    expect(await readToken("access", token)).toMatchObject({ sub: "admin-1", ver: 3 });
  });

  it("sends a signed-out visitor to the login page, and leaves that page alone", async () => {
    expect((await visit("/admin/projects")).headers.get("location")).toBe("http://site.test/admin");
    expect((await visit("/admin")).headers.get("location")).toBeNull();
  });

  it("keeps the cookies when the database is down", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    findUnique.mockRejectedValue(new Error("offline"));
    const { refreshToken } = await issueTokens(account);
    const response = await visit("/admin/hero", `portfolio_refresh_token=${refreshToken}`);
    expect(response.headers.get("location")).toBe("http://site.test/admin");
    expect(cookieNames(response)).toEqual([]);
  });
});

describe("password and logout", () => {
  const change = async (body: object) => {
    const { accessToken } = await issueTokens(account);
    const cookie = `portfolio_access_token=${accessToken}`;
    return passwordRoute(send("/api/auth/password", body, cookie, "PATCH"), args);
  };

  it("stores a new hash, signs others out and keeps this device signed in", async () => {
    const response = await change({ currentPassword: PASSWORD, newPassword: "another long one" });
    expect(response.status).toBe(200);
    expect(cookieNames(response)).toEqual(BOTH);

    const { data } = update.mock.calls[0][0];
    expect(data.tokenVersion).toEqual({ increment: 1 });
    expect(await bcrypt.compare("another long one", data.passwordHash)).toBe(true);
  });

  it.each([
    ["a wrong current password", { currentPassword: "nope", newPassword: "another long one" }, 401],
    ["a short password", { currentPassword: PASSWORD, newPassword: "short" }, 400],
    ["the same password", { currentPassword: PASSWORD, newPassword: PASSWORD }, 400],
  ])("refuses %s", async (_, body, status) => {
    expect((await change(body)).status).toBe(status);
    expect(update).not.toHaveBeenCalled();
  });

  it("clears both cookies on logout", async () => {
    const response = await logoutRoute(send("/api/auth/logout"), args);
    expect(cookieNames(response)).toEqual(BOTH);
    for (const cookie of response.headers.getSetCookie()) expect(cookie).toContain("1970");
  });
});
