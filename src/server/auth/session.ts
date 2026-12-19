import "server-only";
import { ACCESS_COOKIE, readToken } from "@/server/auth/tokens";
import { db } from "@/server/db";
import { unauthorized } from "@/server/errors";

export interface AdminSession {
  sub: string;
  email: string;
}

/**
 * Resolves the signed-in admin from the request's headers, or throws a 401.
 *
 * Unlike the NestJS guard it also compares the token's version with the account,
 * so changing the password signs other devices out at once, not within the hour.
 */
export async function requireAdmin(headers: Headers): Promise<AdminSession> {
  const bearer = headers.get("authorization");
  const token = bearer?.startsWith("Bearer ") ? bearer.slice(7) : readCookie(headers, ACCESS_COOKIE);
  // The admin client looks for "access token" in these two messages to know that
  // renewing the session is worth a try (see src/lib/admin-api.ts).
  if (!token) throw unauthorized("Missing access token");

  const payload = await readToken("access", token);
  const admin =
    payload &&
    (await db().adminUser.findUnique({
      where: { id: payload.sub },
      select: { email: true, tokenVersion: true },
    }));
  if (!admin || payload.ver !== admin.tokenVersion) {
    throw unauthorized("Invalid or expired access token");
  }

  return { sub: payload.sub, email: admin.email };
}

export function readCookie(headers: Headers, wanted: string): string | undefined {
  for (const pair of (headers.get("cookie") ?? "").split(";")) {
    const [name, ...value] = pair.trim().split("=");
    if (name === wanted) return value.join("=") || undefined;
  }
}
