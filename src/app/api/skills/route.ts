import { publicRoute } from "@/server/http";
import { getSkills } from "@/server/services/skills";

export const dynamic = "force-dynamic";

export const GET = publicRoute(async () => getSkills());
