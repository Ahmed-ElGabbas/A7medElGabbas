import { z } from "zod";

/** Accepts international addresses, and nothing that could alter a mail header or link. */
const EMAIL =
  /^(?!\.)(?!.*\.\.)(?!.*\.@)[^\s@"<>(),:;\\[\]]{1,64}@(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+(?:\p{L}{2,}|xn--[a-z0-9-]+)$/u;

export const contactSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().max(254).regex(EMAIL, "email must be an email"),
  subject: z.string().trim().max(200).nullish(),
  message: z.string().trim().min(1).max(5000),
  /** A hidden field that only bots fill in. */
  website: z.string().trim().max(200).nullish(),
});

export const markReadSchema = z.strictObject({ read: z.boolean().nullish() });
