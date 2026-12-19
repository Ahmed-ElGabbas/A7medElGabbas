import { NextResponse, type NextRequest } from "next/server";
import { HttpError } from "@/server/errors";
import {
  ACCESS_COOKIE,
  clearSessionCookies,
  readToken,
  REFRESH_COOKIE,
  setSessionCookies,
} from "@/server/auth/tokens";
import { refresh } from "@/server/services/auth";

/**
 * Keeps the admin signed in. The access token lives an hour; when it has expired
 * the 7-day refresh token is exchanged for a new pair here, because a page cannot
 * set cookies while it renders.
 *
 * This is for convenience, not protection: every admin page and endpoint checks
 * the session itself (see src/server/auth/session.ts).
 */
export async function proxy(request: NextRequest) {
  if (await readToken("access", request.cookies.get(ACCESS_COOKIE)?.value)) {
    return NextResponse.next();
  }

  // The login page is where a failed renewal ends up, so it must not redirect.
  const signedOut = () => {
    if (request.nextUrl.pathname.replace(/\/$/, "") === "/admin") return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return NextResponse.redirect(url);
  };

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) return signedOut();

  try {
    const { tokens } = await refresh(refreshToken);
    // The page rendering this same request must see the new token as well.
    request.cookies.set(ACCESS_COOKIE, tokens.accessToken);
    request.cookies.set(REFRESH_COOKIE, tokens.refreshToken);
    return setSessionCookies(
      NextResponse.next({ request: { headers: request.headers } }),
      tokens,
    );
  } catch (error) {
    if (error instanceof HttpError) return clearSessionCookies(signedOut());
    // A database fault, say. The session may still be good, so keep the cookies.
    console.error("[proxy] could not renew the session", error);
    return signedOut();
  }
}

export const config = {
  matcher: ["/admin/:path*"],
};
