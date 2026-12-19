import { adminRoute, publicRoute, readBody } from "@/server/http";
import { sectionMetaSchema } from "@/server/schemas/content";
import { getSectionMeta, saveSectionMeta } from "@/server/services/site-config";

export const dynamic = "force-dynamic";

export const GET = publicRoute(async ({ params }) => getSectionMeta(params.key));

export const PATCH = adminRoute(async ({ request, params }) =>
  saveSectionMeta(params.key, await readBody(request, sectionMetaSchema)),
);
