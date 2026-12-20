import { adminRoute } from "@/server/http";
import { importFromPortfolio } from "@/server/services/resume";

export const POST = adminRoute(() => importFromPortfolio());
