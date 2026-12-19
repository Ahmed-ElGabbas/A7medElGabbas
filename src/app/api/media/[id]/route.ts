import { adminRoute } from "@/server/http";
import { removeMedia } from "@/server/services/media";

export const DELETE = adminRoute(async ({ params }) => removeMedia(params.id), 204);
