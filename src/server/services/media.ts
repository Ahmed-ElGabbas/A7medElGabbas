import "server-only";
import type { z } from "zod";
import { db } from "@/server/db";
import { badRequest, notFound } from "@/server/errors";
import {
  MAX_UPLOAD_BYTES,
  type mediaFilterSchema,
  type registerSchema,
  type uploadSchema,
} from "@/server/schemas/media";
import {
  deleteObject,
  keyFromPublicUrl,
  missingStorageSettings,
  publicUrl,
  signUpload,
} from "@/server/storage";

const EXTENSIONS: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
  "image/svg+xml": ".svg",
  "application/pdf": ".pdf",
};

/** Lets the admin explain that uploads are off before anyone tries one. */
export function mediaStatus() {
  const missing = missingStorageSettings();
  return { configured: missing.length === 0, missing, maxUploadBytes: MAX_UPLOAD_BYTES };
}

/** Step 1 of an upload: where to send the file. The name is random, never the visitor's. */
export function startUpload({ contentType }: z.output<typeof uploadSchema>) {
  const name = `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}`;
  return signUpload(`uploads/${name}${EXTENSIONS[contentType]}`, contentType);
}

/** Step 2, once the file is stored: adds it to the library. Safe to repeat. */
export async function registerMedia(input: z.output<typeof registerSchema>) {
  const { key, kind, originalFilename, size } = input;
  const url = publicUrl(key);
  return (
    (await db().mediaAsset.findFirst({ where: { url } })) ??
    db().mediaAsset.create({ data: { url, kind, originalFilename, size } })
  );
}

export async function listMedia({ kind }: z.output<typeof mediaFilterSchema> = {}) {
  return {
    items: await db().mediaAsset.findMany({ where: { kind }, orderBy: { createdAt: "desc" } }),
  };
}

/**
 * Deletes the file and its library entry. If R2 cannot be reached the entry still
 * goes, since a library that offers a deleted file is worse than a leftover file.
 */
export async function removeMedia(id: string) {
  const asset = await db().mediaAsset.findUnique({ where: { id } });
  if (!asset) throw notFound(`Media asset "${id}" not found`);

  const key = keyFromPublicUrl(asset.url);
  if (!key) throw badRequest("Asset URL is not in the expected R2 uploads/ prefix");

  try {
    await deleteObject(key);
  } catch (error) {
    console.warn(`[media] ${key} was removed from the library but not from R2`, error);
  }
  await db().mediaAsset.deleteMany({ where: { id } });
}
