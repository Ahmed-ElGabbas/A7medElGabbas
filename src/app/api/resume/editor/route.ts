import { adminRoute } from "@/server/http";
import { getResumeEditor } from "@/server/services/resume";

/** Everything the admin edits, hidden entries included. */
export const GET = adminRoute(() => getResumeEditor());
