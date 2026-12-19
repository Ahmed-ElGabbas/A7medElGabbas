import { publicRoute } from "@/server/http";
import { listProjectCategories } from "@/server/services/projects";

export const dynamic = "force-dynamic";

export const GET = publicRoute(async () => listProjectCategories());
