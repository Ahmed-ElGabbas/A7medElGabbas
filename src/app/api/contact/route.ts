import { after } from "next/server";
import { durationSeconds } from "@/server/auth/tokens";
import { notifyNewSubmission } from "@/server/email/notify";
import { publicRoute, readBody } from "@/server/http";
import { clientIp, rateLimit } from "@/server/rate-limit";
import { contactSchema } from "@/server/schemas/contact";
import { saveSubmission } from "@/server/services/contact";

/** Three messages per visitor in 15 minutes, unless the environment says otherwise. */
const configured = Number(process.env.CONTACT_RATE_LIMIT?.trim());
const messages = rateLimit(
  "contact",
  Number.isInteger(configured) && configured >= 1 ? configured : 3,
  Math.max(1, durationSeconds(process.env.CONTACT_RATE_WINDOW, 15 * 60)),
);

export const POST = publicRoute(async ({ request }) => {
  const ip = clientIp(request);
  await messages.consume(ip ?? "unknown", "Too many messages. Try again in a few minutes.");

  const submission = await saveSubmission(await readBody(request, contactSchema), {
    ip,
    userAgent: request.headers.get("user-agent"),
  });
  // Sent once the visitor has their answer. `after` keeps the function alive for it.
  if (submission) after(() => notifyNewSubmission(submission));

  // The same reply for a bot, so it cannot tell that its message was dropped.
  return {
    received: true,
    message: "Thanks for getting in touch — your message has been received.",
  };
}, 201);
