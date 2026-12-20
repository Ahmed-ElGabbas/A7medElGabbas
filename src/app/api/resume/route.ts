import { loadResume } from "@/lib/content";
import { adminRoute, publicRoute, readBody } from "@/server/http";
import { resumeProfileSchema } from "@/server/schemas/content";
import { saveResumeProfile } from "@/server/services/resume";

/** The resume as visitors see it: hidden entries, sections and contacts left out. */
export const GET = publicRoute(() => loadResume());

export const PATCH = adminRoute(async ({ request }) =>
  saveResumeProfile(await readBody(request, resumeProfileSchema)),
);
