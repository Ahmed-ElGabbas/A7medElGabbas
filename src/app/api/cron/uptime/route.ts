import { createHash, timingSafeEqual } from "node:crypto";
import { unauthorized } from "@/server/errors";
import { publicRoute } from "@/server/http";
import { runUptimeChecks } from "@/server/services/metrics";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const digest = (value: string) => createHash("sha256").update(value).digest();

/**
 * Called on a schedule by .github/workflows/uptime.yml. It has no admin session,
 * so it asks for CRON_SECRET instead, and stays closed while that is not set.
 */
export const GET = publicRoute(async ({ request }) => {
  const secret = process.env.CRON_SECRET?.trim();
  const given = request.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(digest(given), digest(`Bearer ${secret}`))) {
    throw unauthorized("Unauthorized");
  }
  return runUptimeChecks();
});
