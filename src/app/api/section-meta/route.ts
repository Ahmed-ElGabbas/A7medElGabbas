import { publicRoute } from "@/server/http";
import { listSectionMeta } from "@/server/services/site-config";

export const dynamic = "force-dynamic";

export const GET = publicRoute(listSectionMeta);
