import { NextResponse } from "next/server";
import { setSessionCookies } from "@/server/auth/tokens";
import { adminRoute, readBody } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { changePasswordSchema } from "@/server/schemas/auth";
import { changePassword } from "@/server/services/auth";

/** Stops someone at an unlocked computer from guessing the current password. */
const attempts = rateLimit("password", 5, 15 * 60);

export const PATCH = adminRoute(async ({ request, admin }) => {
  const input = await readBody(request, changePasswordSchema);
  await attempts.consume(admin.sub, "Too many attempts. Wait 15 minutes, then try again.");

  const tokens = await changePassword(admin.sub, input);
  await attempts.reset(admin.sub);
  return setSessionCookies(NextResponse.json({ success: true }), tokens);
});
