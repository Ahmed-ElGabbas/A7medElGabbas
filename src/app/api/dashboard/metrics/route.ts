import { adminRoute, readBody } from "@/server/http";
import { dashboardMetricsSchema } from "@/server/schemas/metrics";
import { saveDashboardMetrics } from "@/server/services/metrics";

export const PUT = adminRoute(async ({ request }) =>
  saveDashboardMetrics(await readBody(request, dashboardMetricsSchema)),
);
