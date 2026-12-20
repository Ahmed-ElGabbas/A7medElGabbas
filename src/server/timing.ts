import "server-only";
import { after } from "next/server";
import { db } from "@/server/db";

/** The dashboard's own requests, the uptime job and the health check are not counted. */
const NOT_COUNTED = /^\/api\/(dashboard|cron|health)(\/|$)/;

/**
 * Adds one API answer to this hour's total, after the answer has been sent, so
 * measuring never slows it down. The database keeps the total because a
 * serverless instance forgets everything between visits.
 */
export function recordResponseTime(request: Request, ms: number) {
  if (NOT_COUNTED.test(new URL(request.url).pathname)) return;
  try {
    after(async () => {
      try {
        await save(ms);
      } catch (error) {
        console.error("[timing] could not be saved", error);
      }
    });
  } catch {
    // Called outside a request, as the tests do: there is nothing to measure.
  }
}

async function save(ms: number) {
  const hour = new Date();
  hour.setUTCMinutes(0, 0, 0);
  // One statement, so requests that finish together cannot lose each other's count.
  await db().$executeRaw`
    INSERT INTO response_metrics (hour, requests, total_ms) VALUES (${hour}, 1, ${ms})
    ON CONFLICT (hour) DO UPDATE SET
      requests = response_metrics.requests + 1,
      total_ms = response_metrics.total_ms + EXCLUDED.total_ms
  `;
}
