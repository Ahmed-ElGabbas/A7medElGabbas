import "server-only";
import bcrypt from "bcryptjs";
import { issueTokens, readToken, type Tokens } from "@/server/auth/tokens";
import { db } from "@/server/db";
import { badRequest, unauthorized } from "@/server/errors";

interface SignedIn {
  admin: { id: string; email: string };
  tokens: Tokens;
}

/** Same cost as the seed script, so every stored hash is equally slow to check. */
const BCRYPT_ROUNDS = 12;

/**
 * The hash of a random string nobody kept. An unknown email is checked against
 * it so that it takes as long to refuse as a wrong password does. It must be a
 * valid 60-character hash: bcrypt rejects any other length immediately.
 */
export const DUMMY_HASH = "$2b$12$MCyGrogF2G8vEnB0zB3Gt.k3XYglhCQNbCKhSxBjt5caBYQuFNoHy";

export async function login(input: { email: string; password: string }): Promise<SignedIn> {
  const admin = await db().adminUser.findUnique({ where: { email: input.email.toLowerCase() } });
  const matches = await bcrypt.compare(input.password, admin?.passwordHash ?? DUMMY_HASH);

  if (!admin || !matches) {
    console.warn("[auth] failed sign-in attempt");
    throw unauthorized("Invalid email or password");
  }
  return { admin: { id: admin.id, email: admin.email }, tokens: await issueTokens(admin) };
}

/** Exchanges a refresh token for a new pair. */
export async function refresh(token: string | undefined): Promise<SignedIn> {
  if (!token) throw unauthorized("Missing refresh token");

  const payload = await readToken("refresh", token);
  if (!payload) throw unauthorized("Invalid or expired refresh token");

  const admin = await db().adminUser.findUnique({ where: { id: payload.sub } });
  if (!admin) throw unauthorized("Admin account no longer exists");
  // Issued before the last password change.
  if (payload.ver !== admin.tokenVersion) {
    throw unauthorized("Session has been revoked. Please sign in again.");
  }
  return { admin: { id: admin.id, email: admin.email }, tokens: await issueTokens(admin) };
}

/**
 * Replaces the admin's own password and signs every other device out. Returns
 * new tokens so the device that made the change stays signed in.
 */
export async function changePassword(
  adminId: string,
  input: { currentPassword: string; newPassword: string },
): Promise<Tokens> {
  const admin = await db().adminUser.findUnique({ where: { id: adminId } });
  if (!admin) throw unauthorized("Admin account no longer exists");

  if (!(await bcrypt.compare(input.currentPassword, admin.passwordHash))) {
    console.warn("[auth] failed password change");
    throw unauthorized("Current password is incorrect");
  }
  if (await bcrypt.compare(input.newPassword, admin.passwordHash)) {
    throw badRequest("New password must be different from the current one");
  }

  const updated = await db().adminUser.update({
    where: { id: admin.id },
    data: {
      passwordHash: await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS),
      tokenVersion: { increment: 1 },
    },
  });
  console.info("[auth] password changed; other sessions signed out");
  return issueTokens(updated);
}
