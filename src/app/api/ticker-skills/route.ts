import { publicRoute } from "@/server/http";
import { listTickerSkills, tickerSkills } from "@/server/services/skills";

export const dynamic = "force-dynamic";

export const GET = publicRoute(listTickerSkills);
export const POST = tickerSkills.create;
