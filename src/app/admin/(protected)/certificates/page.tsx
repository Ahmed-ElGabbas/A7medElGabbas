import type { Metadata } from "next";
import { adminRead } from "@/lib/admin-session";
import { readDeepLinkParams } from "@/lib/admin-deep-link";
import type {
  AdminCertificate,
  AdminCertificateStat,
  CategoryOption,
} from "@/lib/admin-api";
import {
  listCertificateCategories,
  listCertificates,
  listCertificateStats,
} from "@/server/services/certificates";
import AdminCertificatesClient from "./certificates-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Certificates",
};

/** Server-side initial fetch (BACKEND_PLAN.md A6); the client only refetches
 *  after a mutation.
 *
 *  `?id=` / `?new=1` are the dashboard's deep links into this page (search
 *  results and the "Add certificate" shortcut). */
export default async function AdminCertificatesPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[]; new?: string | string[] }>;
}) {
  const deepLink = readDeepLinkParams(await searchParams);

  const [certificates, categories, stats] = await Promise.all([
    adminRead<{ items: AdminCertificate[] }>(listCertificates),
    adminRead<{ categories: CategoryOption[] }>(async () => listCertificateCategories()),
    adminRead<{ items: AdminCertificateStat[] }>(listCertificateStats),
  ]);

  return (
    <AdminCertificatesClient
      initialItems={certificates?.items ?? null}
      initialCategories={categories?.categories ?? null}
      initialStats={stats?.items ?? null}
      deepLinkId={deepLink.targetId}
      openNew={deepLink.openNew}
    />
  );
}