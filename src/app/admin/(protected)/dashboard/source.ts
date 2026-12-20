import "server-only";
import { cookies } from "next/headers";
import { getSession } from "@/lib/admin-session";
import { NotConnected } from "@/server/errors";
import type { Source } from "./source-note";

/**
 * Reads what one widget shows. It never throws, so a source that fails leaves
 * the rest of the dashboard working. Like adminRead, it checks the session
 * itself, because a page renders alongside the layout that guards it.
 */
export async function readSource<T>(read: () => Promise<T | null>): Promise<Source<T>> {
  if (!(await getSession((await cookies()).toString()))) return { state: "error" };
  try {
    const data = await read();
    return data === null ? { state: "empty" } : { state: "ready", data };
  } catch (error) {
    if (error instanceof NotConnected) return { state: "off", hint: error.message };
    console.error("[dashboard] a source could not be read", error);
    return { state: "error" };
  }
}
