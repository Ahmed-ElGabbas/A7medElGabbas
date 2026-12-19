import { adminRoute, readBody } from "@/server/http";
import { uploadSchema } from "@/server/schemas/media";
import { startUpload } from "@/server/services/media";

export const POST = adminRoute(
  async ({ request }) => startUpload(await readBody(request, uploadSchema)),
  201,
);
