import { z } from "zod";
import { adminRoute, parse } from "@/server/http";
import { search } from "@/server/services/dashboard";

const searchSchema = z.strictObject({
  q: z.string().trim().min(1, "q is required").max(120),
});

export const GET = adminRoute(async ({ request }) => {
  const query = Object.fromEntries(new URL(request.url).searchParams);
  return search(parse(searchSchema, query).q);
});
