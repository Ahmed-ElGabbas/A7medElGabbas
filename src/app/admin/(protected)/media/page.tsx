import type { Metadata } from "next";
import { adminRead } from "@/lib/admin-session";
import type { AdminMediaAsset, MediaStatus } from "@/lib/admin-api";
import { listMedia, mediaStatus } from "@/server/services/media";
import AdminMediaClient from "./media-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Media",
};

export default async function AdminMediaPage() {
  const [media, status] = await Promise.all([
    adminRead<{ items: AdminMediaAsset[] }>(listMedia),
    adminRead<MediaStatus>(async () => mediaStatus()),
  ]);

  return (
    <AdminMediaClient initialItems={media?.items ?? null} initialStatus={status} />
  );
}