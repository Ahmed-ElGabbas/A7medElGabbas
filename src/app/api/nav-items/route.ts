import { publicRoute } from "@/server/http";
import { listNavItems, navItems } from "@/server/services/nav";

export const dynamic = "force-dynamic";

export const GET = publicRoute(listNavItems);
export const POST = navItems.create;
