import { adminRoute, publicRoute, readBody } from "@/server/http";
import { aboutSchema } from "@/server/schemas/content";
import { getAbout, updateAbout } from "@/server/services/about";

export const dynamic = "force-dynamic";

export const GET = publicRoute(getAbout);

export const PATCH = adminRoute(async ({ request }) =>
  updateAbout(await readBody(request, aboutSchema)),
);
