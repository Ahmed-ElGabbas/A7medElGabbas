import { adminRoute } from "@/server/http";
import { getOverview } from "@/server/services/dashboard";

export const GET = adminRoute(async ({ request }) => {
  const limit = Number.parseInt(new URL(request.url).searchParams.get("limit") ?? "", 10);
  return getOverview(Number.isNaN(limit) ? undefined : limit);
});
