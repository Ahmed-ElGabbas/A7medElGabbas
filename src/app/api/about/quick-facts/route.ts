import { publicRoute } from "@/server/http";
import { listQuickFacts, quickFacts } from "@/server/services/about";

export const dynamic = "force-dynamic";

export const GET = publicRoute(listQuickFacts);
export const POST = quickFacts.create;
