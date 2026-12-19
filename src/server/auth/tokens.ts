import "server-only";
import { jwtVerify, SignJWT, type JWTPayload } from "jose";
import { NextResponse } from "next/server";
import { requireEnv } from "@/server/env";

export const ACCESS_COOKIE = "portfolio_access_token";
export const REFRESH_COOKIE = "portfolio_refresh_token";

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

type Kind = "access" | "refresh";

const KINDS = {
  access: { secret: "JWT_SECRET", ttl: "JWT_ACCESS_EXPIRES_IN", fallback: 60 * 60 },
  refresh: { secret: "JWT_REFRESH_SECRET", ttl: "JWT_REFRESH_EXPIRES_IN", fallback: 7 * 86400 },
} as const;

const secretFor = (kind: Kind) => new TextEncoder().encode(requireEnv(KINDS[kind].secret));

/** Reads "1h", "7d" or "900" as seconds; anything else gives the fallback. */
export function durationSeconds(value: string | undefined, fallback: number): number {
  const match = /^(\d+)([smhd])?$/.exec((value ?? "").trim());
  if (!match) return fallback;
  const unit = { s: 1, m: 60, h: 3600, d: 86400 }[match[2] ?? "s"] ?? 1;
  return Number(match[1]) * unit;
}

const ttl = (kind: Kind) => durationSeconds(process.env[KINDS[kind].ttl], KINDS[kind].fallback);

/**
 * Signs both tokens, in the format the NestJS API also reads. `ver` is the
 * account's token version: changing the password raises it, which makes every
 * token signed before that invalid.
 */
export async function issueTokens(admin: {
  id: string;
  email: string;
  tokenVersion: number;
}): Promise<Tokens> {
  const sign = (kind: Kind, claims: JWTPayload) =>
    new SignJWT({ ...claims, type: kind, ver: admin.tokenVersion })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setSubject(admin.id)
      .setIssuedAt()
      .setExpirationTime(`${ttl(kind)}s`)
      .sign(secretFor(kind));

  const [accessToken, refreshToken] = await Promise.all([
    sign("access", { email: admin.email }),
    sign("refresh", {}),
  ]);
  return { accessToken, refreshToken };
}

/** The token's contents, or null when it is missing, expired or not genuine. */
export async function readToken(kind: Kind, token: string | undefined) {
  if (!token) return null;
  const secret = secretFor(kind);
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    return payload.type === kind && payload.sub ? { sub: payload.sub, ver: payload.ver } : null;
  } catch {
    return null;
  }
}

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
});

/** Always sets both cookies: renewing only one is what used to end sessions after an hour. */
export function setSessionCookies<T extends NextResponse>(response: T, tokens: Tokens): T {
  response.cookies.set(ACCESS_COOKIE, tokens.accessToken, {
    ...cookieOptions(),
    maxAge: ttl("access"),
  });
  response.cookies.set(REFRESH_COOKIE, tokens.refreshToken, {
    ...cookieOptions(),
    maxAge: ttl("refresh"),
  });
  return response;
}

export function clearSessionCookies<T extends NextResponse>(response: T): T {
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE]) {
    response.cookies.set(name, "", { ...cookieOptions(), expires: new Date(0) });
  }
  return response;
}
