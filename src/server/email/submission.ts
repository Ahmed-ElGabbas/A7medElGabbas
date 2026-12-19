import type { ContactSubmission } from "@prisma/client";

type Submission = Pick<
  ContactSubmission,
  "id" | "name" | "email" | "subject" | "message" | "createdAt"
>;

/** Everything below comes from a public form, so nothing goes into the HTML as it is. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const label = (text: string) =>
  `<p style="margin:0 0 4px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#8a8a8a;">${text}</p>`;

/** The email that tells the owner about a new message. `siteUrl` is the site's address. */
export function submissionEmail(submission: Submission, siteUrl: string) {
  const { name, email, message } = submission;
  const inboxUrl = `${siteUrl.replace(/\/+$/, "")}/admin/contact?submission=${encodeURIComponent(submission.id)}`;
  const subject = submission.subject.trim() || "(no subject)";
  const receivedAt = submission.createdAt.toISOString();
  // A line break here could add a mail header.
  const shortName = name.replace(/[\r\n\t]+/g, " ").trim().slice(0, 60);
  const mailto = `mailto:${encodeURIComponent(email).replace("%40", "@")}`;

  const text = [
    "New submission on your portfolio contact form.",
    "",
    `Name:     ${name}`,
    `Email:    ${email}`,
    `Subject:  ${subject}`,
    `Received: ${receivedAt}`,
    "",
    "Message:",
    message,
    "",
    `Open in the admin inbox: ${inboxUrl}`,
  ].join("\n");

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#0b0b0c;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;">
    <div style="max-width:640px;margin:0 auto;padding:24px;">
      <p style="margin:0 0 16px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#c9a227;">
        Portfolio / contact
      </p>

      <div style="border:1px solid #2a2a2c;border-radius:12px;padding:20px;background:#111113;">
        <p style="margin:0 0 16px;font-size:15px;color:#f4f4f5;">
          New submission from <strong style="color:#c9a227;">${escapeHtml(name)}</strong>
        </p>

        <div style="margin-bottom:14px;">
          ${label("Name")}
          <p style="margin:0;font-size:14px;color:#f4f4f5;">${escapeHtml(name)}</p>
        </div>

        <div style="margin-bottom:14px;">
          ${label("Email")}
          <p style="margin:0;font-size:14px;"><a href="${escapeHtml(mailto)}" style="color:#c9a227;">${escapeHtml(email)}</a></p>
        </div>

        <div style="margin-bottom:14px;">
          ${label("Subject")}
          <p style="margin:0;font-size:14px;color:#f4f4f5;">${escapeHtml(subject)}</p>
        </div>

        <div style="margin-bottom:18px;">
          ${label("Message")}
          <p style="margin:0;font-size:14px;line-height:1.6;color:#f4f4f5;white-space:pre-wrap;word-break:break-word;">${escapeHtml(message)}</p>
        </div>

        <a href="${escapeHtml(inboxUrl)}" style="display:inline-block;padding:10px 16px;border-radius:8px;background:#c9a227;color:#0b0b0c;font-size:12px;letter-spacing:.06em;text-transform:uppercase;text-decoration:none;">
          Open in admin inbox
        </a>

        <p style="margin:16px 0 0;font-size:11px;color:#8a8a8a;">
          Received ${escapeHtml(receivedAt)} &middot; Reply directly to ${escapeHtml(email)}
        </p>
      </div>
    </div>
  </body>
</html>`;

  return { subject: `New portfolio contact submission from ${shortName || "someone"}`, text, html };
}
