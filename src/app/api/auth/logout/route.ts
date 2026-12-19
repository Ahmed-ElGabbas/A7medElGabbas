import { NextResponse } from "next/server";
import { clearSessionCookies } from "@/server/auth/tokens";
import { publicRoute } from "@/server/http";

export const POST = publicRoute(async () =>
  clearSessionCookies(NextResponse.json({ success: true })),
);
