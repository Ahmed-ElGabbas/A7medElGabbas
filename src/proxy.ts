import { NextResponse, type NextRequest } from "next/server";


const ACCESS_COOKIE = "portfolio_access_token";
const REFRESH_COOKIE = "portfolio_refresh_token";

/**
 * This is Next.js 16's `proxy` file (the old `middleware`). It runs on the
 * Node.js runtime, which Vercel Services requires: an Edge middleware fails
 * the deployment there.
 *
 * Auth wall for /admin/*. The access token lives only 1h, so when it is stale
 * we transparently exchange the 7-day refresh token for a new pair.
 *
 * The proxy is the only place that can both read the incoming httpOnly cookies
 * and write updated ones. Crucially, on a successful refresh we also rewrite
 * the *request* cookie header so the server component rendering this same
 * request sees the new access token instead of redirecting to the login page.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The login page handles its own redirect once authenticated.
  if (pathname === "/admin" || pathname === "/admin/") {
    return NextResponse.next();
  }

  const cookieHeader = request.headers.get("cookie") ?? "";

  // The site's own /api path always leads to the API: Vercel routes it to the
  // API service of this project, and anywhere else next.config.ts proxies it.
  // The private service address is used when the platform exposes it here.
  const API_ORIGIN = process.env.API_INTERNAL_URL ?? `${request.nextUrl.origin}/api`;

  const me = await fetch(`${API_ORIGIN}/auth/me`, {
    headers: { cookie: cookieHeader },
    cache: "no-store",
  }).catch(() => null);

  if (me?.ok) {
    return NextResponse.next();
  }

  if (!request.cookies.has(REFRESH_COOKIE)) {
    return redirectToLogin(request);
  }

  const refreshed = await fetch(`${API_ORIGIN}/auth/refresh`, {
    method: "POST",
    headers: { cookie: cookieHeader },
    cache: "no-store",
  }).catch(() => null);

  if (!refreshed?.ok) {
    const response = redirectToLogin(request);
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }

  const setCookies = refreshed.headers.getSetCookie();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("cookie", mergeCookies(cookieHeader, setCookies));

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  for (const cookie of setCookies) {
    response.headers.append("set-cookie", cookie);
  }

  return response;
}

/** Overlays refreshed `name=value` pairs onto an existing Cookie header. */
function mergeCookies(cookieHeader: string, setCookies: string[]): string {
  const jar = new Map<string, string>();

  for (const pair of cookieHeader.split(";")) {
    const [name, ...rest] = pair.trim().split("=");
    if (name) jar.set(name, rest.join("="));
  }

  for (const raw of setCookies) {
    const first = raw.split(";")[0];
    const [name, ...rest] = first.split("=");
    if (name) jar.set(name.trim(), rest.join("="));
  }

  return [...jar].map(([name, value]) => `${name}=${value}`).join("; ");
}

function redirectToLogin(request: NextRequest): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = "/admin";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path+"],
};
