"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import AdminSidebar from "./dashboard/admin-sidebar";
import AdminDashboardSearch from "./dashboard/dashboard-search";
import AdminChangePasswordDialog from "./dashboard/change-password-dialog";
import AdminExportBackupButton from "./dashboard/export-backup-button";
import { DashboardOverviewProvider } from "./dashboard/overview-context";
import { Toaster } from "sonner";
import type { AdminDashboardOverview } from "@/lib/admin-api";

/**
 * The admin frame: a rail that stays put on wide screens and becomes a drawer
 * on narrow ones, a top bar with search and the account actions, and the page
 * body at close to full width.
 */
export default function AdminShell({
  overview,
  email,
  iconUrl,
  children,
}: {
  overview: AdminDashboardOverview | null;
  email: string;
  iconUrl: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // The drawer remembers the page it was opened on, so following a link to
  // another page closes it without an effect.
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const drawer = drawerPath === pathname;
  const setDrawer = (open: boolean) => setDrawerPath(open ? pathname : null);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerPath(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawer]);

  const rail = (
    // useSearchParams (for the Navigation entry's ?tab=) needs a boundary.
    <Suspense fallback={null}>
      <AdminSidebar
        counts={overview?.counts ?? null}
        unreadContacts={overview?.contact.unread ?? 0}
        email={email}
        iconUrl={iconUrl}
      />
    </Suspense>
  );

  return (
    <DashboardOverviewProvider value={overview}>
      <div className="flex min-h-screen">
        <div className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border lg:block">{rail}</div>

        <AnimatePresence>
          {drawer ? (
            <>
              <motion.div
                key="scrim"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setDrawer(false)}
                className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              />
              <motion.div
                key="drawer"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                // A link to the page you are already on (or its other tab) does
                // not change the path, so a click inside closes the drawer too.
                onClick={() => setDrawer(false)}
                className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-border bg-background lg:hidden"
              >
                {rail}
              </motion.div>
            </>
          ) : null}
        </AnimatePresence>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-border bg-background">
            <div className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 sm:px-8 lg:px-10">
              <button
                type="button"
                onClick={() => setDrawer(!drawer)}
                aria-label={drawer ? "Close menu" : "Open menu"}
                aria-expanded={drawer}
                className="-ml-2 flex size-10 items-center justify-center rounded-full transition-colors hover:bg-accent lg:hidden"
              >
                {drawer ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
              </button>

              <AdminDashboardSearch />

              <div className="ml-auto flex flex-wrap items-center gap-2">
                <Link href="/" target="_blank" className="adm-btn" title="Open the public site in a new tab">
                  <span className="hidden sm:inline">View site</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
                <AdminExportBackupButton />
                <AdminChangePasswordDialog email={email} />
                <ThemeToggle />
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">{children}</main>
        </div>
      </div>
      {/* Saved and failed messages from every admin page */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "var(--card)",
            color: "var(--foreground)",
            border: "1px solid var(--foreground)",
            borderRadius: "0.5rem",
            boxShadow: "none",
            fontFamily: "inherit",
            fontSize: "0.9375rem",
          },
        }}
      />
    </DashboardOverviewProvider>
  );
}
