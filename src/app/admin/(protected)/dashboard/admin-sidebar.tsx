"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { SiteImage } from "@/components/ui/site-image";
import { IMAGES } from "@/config/images";
import AdminSignOutButton from "../sign-out-button";
import { isActiveSection, MAIN_SECTIONS, MORE_SECTIONS, type AdminSection } from "./sections";
import type { AdminDashboardOverview } from "@/lib/admin-api";

/**
 * The admin rail, shown on every admin page: the everyday pages, then the rest
 * under "More". The page you are on is struck with the marker.
 */
export default function AdminSidebar({
  counts,
  unreadContacts,
  email,
  iconUrl,
}: {
  counts: AdminDashboardOverview["counts"] | null;
  unreadContacts: number;
  email: string;
  iconUrl: string;
}) {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  const items = [...MAIN_SECTIONS, ...MORE_SECTIONS];

  // "/admin/site-config" also prefixes the Navigation entry (same path plus
  // ?tab=nav), so when a query-specific entry matches it wins.
  const activeHref =
    items.find((item) => item.href.includes("?") && isActiveSection(item.href, pathname, search))?.href ??
    items.find((item) => isActiveSection(item.href, pathname, search))?.href;

  const list = (sections: readonly AdminSection[], labelledBy?: string) => (
    <ul className="space-y-0.5" aria-labelledby={labelledBy}>
      {sections.map((section) => {
        const Icon = section.icon;
        const active = section.href === activeHref;
        const count = section.countKey ? counts?.[section.countKey] : undefined;
        const unread = section.href === "/admin/contact" ? unreadContacts : 0;

        return (
          <li key={section.href}>
            <Link
              href={section.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-[0.9375rem] transition-colors duration-200 ${
                active
                  ? "bg-marker font-semibold text-marker-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <Icon className="h-[1.125rem] w-[1.125rem] shrink-0" strokeWidth={1.75} aria-hidden />
              <span className="min-w-0 flex-1 truncate">{section.label}</span>

              {unread > 0 ? (
                <span className="shrink-0 rounded-full bg-foreground px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-background tabular-nums">
                  {unread}
                  <span className="sr-only"> unread</span>
                </span>
              ) : typeof count === "number" && count > 0 ? (
                <span className="shrink-0 font-mono text-xs tabular-nums opacity-70">{count}</span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <aside className="flex h-full flex-col bg-background">
      <Link href="/admin/dashboard" className="flex items-center gap-1 px-4 pt-4 pb-3">
        <SiteImage
          src={iconUrl}
          fallback={IMAGES.icon.fallback}
          alt=""
          width={44}
          height={44}
          className="size-11 object-cover invert dark:invert-0"
        />
        <span className="min-w-0">
          <span className="block truncate text-[0.9375rem] leading-tight font-semibold tracking-tight">
            Portfolio
          </span>
          <span className="eyebrow block">Admin</span>
        </span>
      </Link>

      <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 py-3">
        {list(MAIN_SECTIONS)}
        <p id="admin-more" className="eyebrow px-3 pt-6 pb-2">
          More
        </p>
        {list(MORE_SECTIONS, "admin-more")}
      </nav>

      <div className="border-t border-border px-4 py-4">
        <p className="eyebrow mb-1">Signed in</p>
        <p className="mb-3 truncate text-sm" title={email}>
          {email}
        </p>
        {/* Reused so signing out stays one code path. */}
        <AdminSignOutButton />
      </div>
    </aside>
  );
}
