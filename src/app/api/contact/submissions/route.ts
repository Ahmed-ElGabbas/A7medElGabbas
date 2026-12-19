import { adminRoute } from "@/server/http";
import { listSubmissions } from "@/server/services/contact";

export const GET = adminRoute(listSubmissions);
