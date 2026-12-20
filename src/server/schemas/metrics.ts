import { z } from "zod";

export const dashboardMetricsSchema = z.strictObject({
  testCoverage: z
    .number("testCoverage must be a number from 0 to 100")
    .min(0)
    .max(100)
    .nullable(),
  testCoverageDate: z.iso.date("testCoverageDate must be a date").nullable(),
});
