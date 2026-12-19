import { publicRoute } from "@/server/http";
import { listStats, stats } from "@/server/services/stats";

export const dynamic = "force-dynamic";

export const GET = publicRoute(listStats);
export const POST = stats.create;
