import { cookies } from "next/headers";
import { cache } from "react";
import { requireAdmin, type AdminSession } from "@/server/auth/session";
import { HttpError } from "@/server/errors";

/** The signed-in admin for a page, or null when there is no valid session. */
export const getSession = cache(async (cookieHeader: string): Promise<AdminSession | null> => {
  if (!cookieHeader) return null;
  try {
    return await requireAdmin(new Headers({ cookie: cookieHeader }));
  } catch (error) {
    if (!(error instanceof HttpError)) console.error("[session] could not be checked", error);
    return null;
  }
});

/**
 * Loads content for an admin page, or returns null when that fails, which the
 * page shows as "could not load".
 *
 * It checks the session itself: Next.js renders a page alongside its layout, so
 * the layout's redirect alone would not keep the page from reading. The result
 * goes through JSON to have the same shape the admin gets from the API, where
 * dates are text.
 */
export async function adminRead<T>(read: () => Promise<unknown>): Promise<T | null> {
  if (!(await getSession((await cookies()).toString()))) return null;
  try {
    return JSON.parse(JSON.stringify(await read())) as T;
  } catch (error) {
    console.error("[admin] could not load content", error);
    return null;
  }
}
