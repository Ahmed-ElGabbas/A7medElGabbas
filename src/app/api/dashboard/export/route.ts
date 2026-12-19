import { adminRoute } from "@/server/http";
import { exportContent } from "@/server/services/dashboard";

/** Opening this address saves a file instead of showing the JSON. */
export const GET = adminRoute(async () =>
  Response.json(await exportContent(), {
    headers: { "Content-Disposition": 'attachment; filename="portfolio-backup.json"' },
  }),
);
