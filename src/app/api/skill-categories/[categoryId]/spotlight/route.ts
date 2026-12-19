import { adminRoute, readBody } from "@/server/http";
import { spotlightSchema } from "@/server/schemas/content";
import { saveSpotlight } from "@/server/services/skills";

export const PATCH = adminRoute(async ({ request, params }) =>
  saveSpotlight(params.categoryId, await readBody(request, spotlightSchema)),
);
