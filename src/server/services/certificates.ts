import "server-only";
import type { Certificate, CertificateCategory } from "@prisma/client";
import { collection } from "@/server/collection";
import { db } from "@/server/db";
import { notFound } from "@/server/errors";
import {
  certificateSchema,
  certificateStatSchema,
  issuingOrganizationSchema,
} from "@/server/schemas/content";

const CATEGORY_LABELS: Record<CertificateCategory, string> = {
  MOBILE_FLUTTER: "Mobile & Flutter",
  WEB_FRONTEND: "Web & Frontend",
  BACKEND_APIS: "Backend & APIs",
  ALGORITHMS_AI: "Algorithms & AI",
};

const withLabel = (row: Certificate) => ({ ...row, categoryLabel: CATEGORY_LABELS[row.category] });

export async function listCertificates() {
  const rows = await db().certificate.findMany({ orderBy: [{ order: "asc" }, { title: "asc" }] });
  return { items: rows.map(withLabel) };
}

/** The fixed category list, for the filter tabs and the admin form. */
export function listCertificateCategories() {
  return {
    categories: Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label })),
  };
}

export async function listCertificateStats() {
  return {
    items: await db().certificateStat.findMany({ orderBy: [{ order: "asc" }, { label: "asc" }] }),
  };
}

export async function getCertificate(id: string) {
  const row = await db().certificate.findUnique({ where: { id } });
  if (!row) throw notFound(`Certificate "${id}" not found`);
  return withLabel(row);
}

export async function listIssuingOrganizations() {
  return {
    items: await db().issuingOrganization.findMany({
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
  };
}

export const certificates = collection({
  model: "certificate",
  label: "Certificate",
  schema: certificateSchema,
  list: listCertificates,
  present: withLabel,
});

export const certificateStats = collection({
  model: "certificateStat",
  label: "Certificate stat",
  schema: certificateStatSchema,
  list: listCertificateStats,
});

export const issuingOrganizations = collection({
  model: "issuingOrganization",
  label: "Issuing organization",
  schema: issuingOrganizationSchema,
  list: listIssuingOrganizations,
});
