import { publicRoute } from "@/server/http";
import { mediaStatus } from "@/server/services/media";

export const dynamic = "force-dynamic";

/** Public: it names the settings that are missing, never their values. */
export const GET = publicRoute(async () => mediaStatus());
