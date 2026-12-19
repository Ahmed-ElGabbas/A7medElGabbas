import { publicRoute } from "@/server/http";
import { getStat, stats } from "@/server/services/stats";

export const dynamic = "force-dynamic";

export const GET = publicRoute(async ({ params }) => getStat(params.id));
export const PATCH = stats.update;
export const DELETE = stats.remove;
