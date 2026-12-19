import { z } from "zod";

export const loginSchema = z.strictObject({
  email: z.email("email must be a valid email address").max(254),
  password: z.string().min(1, "password is required").max(200),
});

/** Passwords are exact secrets, so unlike other fields they are never trimmed. */
export const changePasswordSchema = z.strictObject({
  currentPassword: z.string().min(1, "currentPassword is required").max(200),
  newPassword: z.string().min(12, "newPassword must be at least 12 characters").max(200),
});
