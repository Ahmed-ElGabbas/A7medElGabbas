import { NextResponse } from "next/server";
import { readCookie } from "@/server/auth/session";
import { REFRESH_COOKIE, setSessionCookies } from "@/server/auth/tokens";
import { publicRoute } from "@/server/http";
import { refresh } from "@/server/services/auth";

export const POST = publicRoute(async ({ request }) => {
  const { admin, tokens } = await refresh(readCookie(request.headers, REFRESH_COOKIE));
  return setSessionCookies(NextResponse.json({ admin }), tokens);
});
