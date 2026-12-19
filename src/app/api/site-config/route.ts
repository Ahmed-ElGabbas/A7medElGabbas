import { adminRoute, publicRoute, readBody } from "@/server/http";
import { siteConfigSchema } from "@/server/schemas/content";
import { getSiteConfig, updateSiteConfig } from "@/server/services/site-config";

export const dynamic = "force-dynamic";

export const GET = publicRoute(getSiteConfig);

export const PATCH = adminRoute(async ({ request }) =>
  updateSiteConfig(await readBody(request, siteConfigSchema)),
);
