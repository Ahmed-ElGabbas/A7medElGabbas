import { adminRoute, readBody } from "@/server/http";
import { futureGoalsSchema } from "@/server/schemas/content";
import { saveFutureGoals } from "@/server/services/experience";

export const PATCH = adminRoute(async ({ request }) =>
  saveFutureGoals(await readBody(request, futureGoalsSchema)),
);
