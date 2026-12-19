import { publicRoute } from "@/server/http";
import { getNavItem, navItems } from "@/server/services/nav";

export const dynamic = "force-dynamic";

export const GET = publicRoute(async ({ params }) => getNavItem(params.id));
export const PATCH = navItems.update;
export const DELETE = navItems.remove;
