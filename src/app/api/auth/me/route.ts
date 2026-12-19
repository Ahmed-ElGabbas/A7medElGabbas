import { adminRoute } from "@/server/http";

export const dynamic = "force-dynamic";

export const GET = adminRoute(async ({ admin }) => ({ admin }));
