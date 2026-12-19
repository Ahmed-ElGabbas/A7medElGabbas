import "server-only";
import { createHmac } from "node:crypto";
import type { z } from "zod";
import { db } from "@/server/db";
import { notificationStatus } from "@/server/email/notify";
import { requireEnv } from "@/server/env";
import { notFound } from "@/server/errors";
import type { contactSchema, markReadSchema } from "@/server/schemas/contact";

/**
 * Enough to recognise the same sender twice, without storing an address. Changing
 * it, or the secret, would stop new messages from matching the stored ones.
 */
function hashIp(ip: string): string {
  const secret = process.env.CONTACT_IP_HASH_SALT?.trim() || requireEnv("JWT_SECRET");
  return createHmac("sha256", secret).update(ip).digest("hex");
}

/** Saves a message. Returns null, saving nothing, when a bot filled the hidden field. */
export async function saveSubmission(
  { website, subject, ...input }: z.output<typeof contactSchema>,
  visitor: { ip: string | null; userAgent: string | null },
) {
  if (website) return null;

  return db().contactSubmission.create({
    data: {
      ...input,
      subject: subject ?? "",
      ipHash: visitor.ip ? hashIp(visitor.ip) : null,
      userAgent: visitor.userAgent?.trim().slice(0, 500) || null,
    },
  });
}

export async function listSubmissions() {
  const [items, unreadCount] = await Promise.all([
    db().contactSubmission.findMany({ orderBy: { createdAt: "desc" } }),
    db().contactSubmission.count({ where: { read: false } }),
  ]);
  return { items, unreadCount, notifications: notificationStatus() };
}

export async function markRead(id: string, { read }: z.output<typeof markReadSchema>) {
  const [row] = await db().contactSubmission.updateManyAndReturn({
    where: { id },
    data: { read: read ?? true },
  });
  if (!row) throw notFound(`Contact submission "${id}" not found`);
  return row;
}
