import { publicRoute } from "@/server/http";
import { getExperience } from "@/server/services/experience";

export const dynamic = "force-dynamic";

export const GET = publicRoute(async () => getExperience());
