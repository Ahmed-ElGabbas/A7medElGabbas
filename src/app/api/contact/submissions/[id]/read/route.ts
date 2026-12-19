import { adminRoute, readBody } from "@/server/http";
import { markReadSchema } from "@/server/schemas/contact";
import { markRead } from "@/server/services/contact";

export const PATCH = adminRoute(async ({ request, params }) =>
  markRead(params.id, await readBody(request, markReadSchema)),
);
