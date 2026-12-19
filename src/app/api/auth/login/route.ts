import { NextResponse } from "next/server";
import { setSessionCookies } from "@/server/auth/tokens";
import { publicRoute, readBody } from "@/server/http";
import { clientIp, rateLimit } from "@/server/rate-limit";
import { loginSchema } from "@/server/schemas/auth";
import { login } from "@/server/services/auth";

/** Five wrong passwords per address in 15 minutes; signing in clears the count. */
const attempts = rateLimit("login", 5, 15 * 60);

export const POST = publicRoute(async ({ request }) => {
  const input = await readBody(request, loginSchema);
  const ip = clientIp(request) ?? "unknown";
  await attempts.consume(ip, "Too many sign-in attempts. Wait 15 minutes, then try again.");

  const { admin, tokens } = await login(input);
  await attempts.reset(ip);
  return setSessionCookies(NextResponse.json({ admin }), tokens);
});
