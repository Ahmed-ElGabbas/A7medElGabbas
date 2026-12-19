import { MediaKind } from "@prisma/client";
import { z } from "zod";
import { UPLOAD_KEY } from "@/server/storage";

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

const MIME_TYPE = /^(image\/(png|jpe?g|webp|gif|avif|svg\+xml)|application\/pdf)$/;

export const uploadSchema = z.strictObject({
  contentType: z
    .string()
    .regex(MIME_TYPE, "contentType must be an image/* type or application/pdf"),
  originalFilename: z.string().trim().min(1).max(200),
  size: z.int().min(1).max(MAX_UPLOAD_BYTES),
});

export const registerSchema = uploadSchema.extend({
  key: z
    .string()
    .trim()
    .max(300)
    .regex(UPLOAD_KEY, "key must be the one the upload link was made for"),
  kind: z.enum(MediaKind),
});

export const mediaFilterSchema = z.object({ kind: z.enum(MediaKind).optional() });
