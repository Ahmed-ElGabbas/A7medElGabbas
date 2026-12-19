import "server-only";
import type { ContactSubmission } from "@prisma/client";
import { submissionEmail } from "@/server/email/submission";

const read = (name: string) => process.env[name]?.trim() ?? "";

/** Shown in the admin inbox, so that a missing setting is noticed. */
export function notificationStatus() {
  const missing = ["RESEND_API_KEY", "ADMIN_NOTIFICATION_EMAIL"].filter((name) => !read(name));
  return { configured: missing.length === 0, missing };
}

/** The site's own address. Never taken from the request, where it could be forged. */
function siteUrl(): string {
  const vercel = read("VERCEL_PROJECT_PRODUCTION_URL");
  return read("FRONTEND_URL") || (vercel && `https://${vercel}`);
}

/**
 * Emails the owner about a new message, through Resend. Never throws: the message
 * is already saved, so a failed email is only logged.
 */
export async function notifyNewSubmission(submission: ContactSubmission): Promise<void> {
  const { configured, missing } = notificationStatus();
  if (!configured) {
    console.warn(`[contact] No email for ${submission.id}: ${missing.join(", ")} not set`);
    return;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${read("RESEND_API_KEY")}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        // Resend's test sender, which only delivers to the account's own address.
        from: read("NOTIFICATION_FROM_EMAIL") || "Portfolio <onboarding@resend.dev>",
        to: read("ADMIN_NOTIFICATION_EMAIL"),
        // So that "Reply" in the owner's mail app goes to the visitor.
        reply_to: submission.email,
        ...submissionEmail(submission, siteUrl()),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      throw new Error(`Resend answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
    }
  } catch (error) {
    console.error(`[contact] Email for ${submission.id} failed; the message is saved`, error);
  }
}
