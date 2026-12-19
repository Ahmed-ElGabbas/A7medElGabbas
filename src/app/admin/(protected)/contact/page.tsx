import type { Metadata } from "next";
import { adminRead } from "@/lib/admin-session";
import type { ContactInbox } from "@/lib/admin-api";
import { listSubmissions } from "@/server/services/contact";
import AdminContactClient from "./contact-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact inbox",
};

export default async function AdminContactPage({
  searchParams,
}: {
  // Backs the ?submission=<id> deep link in the notification email, so the admin lands on the exact message.
  searchParams: Promise<{ submission?: string | string[] }>;
}) {
  const params = await searchParams;

  const raw = params.submission;
  const highlightId = (Array.isArray(raw) ? raw[0] : raw)?.trim() || null;

  const inbox = await adminRead<ContactInbox>(listSubmissions);

  return (
    <AdminContactClient
      initialInbox={inbox}
      highlightId={highlightId}
    />
  );
}