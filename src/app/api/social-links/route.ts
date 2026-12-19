import { adminRoute, readBody } from "@/server/http";
import { socialLinksSchema } from "@/server/schemas/content";
import { updateSocialLinks } from "@/server/services/site-config";

export const PATCH = adminRoute(async ({ request }) =>
  updateSocialLinks(await readBody(request, socialLinksSchema)),
);
