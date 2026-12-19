import { adminRoute, readBody } from "@/server/http";
import { quoteSchema } from "@/server/schemas/content";
import { saveQuote } from "@/server/services/skills";

export const PATCH = adminRoute(async ({ request }) =>
  saveQuote(await readBody(request, quoteSchema)),
);
