import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminRead, getSession } from "@/lib/admin-session";
import type { AdminDashboardOverview } from "@/lib/admin-api";
import { loadSite } from "@/lib/content";
import { getOverview } from "@/server/services/dashboard";
import AdminShell from "./admin-shell";

export const dynamic = "force-dynamic";

/**
 * Auth wall and frame for every route under /admin/* except the login page.
 * Unauthenticated requests are sent back to /admin.
 *
 * The overview is fetched once here and shared through context (see
 * dashboard/overview-context.tsx), so the sidebar's counters, the unread badge
 * and the dashboard's tiles all come from a single request on every page.
 */
export default async function AdminSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession((await cookies()).toString());

  if (!session) {
    redirect("/admin");
  }

  const [overview, site] = await Promise.all([
    adminRead<AdminDashboardOverview>(() => getOverview()),
    loadSite(),
  ]);

  return (
    <AdminShell overview={overview} email={session.email} iconUrl={site.iconUrl}>
      {children}
    </AdminShell>
  );
}
