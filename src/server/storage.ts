import "server-only";
import { AwsClient } from "aws4fetch";
import { HttpError } from "@/server/errors";

/** Cloudflare R2, where uploaded files live. All five settings are needed. */
const VARIABLES = [
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET",
  "R2_PUBLIC_URL",
] as const;

/** An upload link is used at once, so it stops working after five minutes. */
const LINK_SECONDS = 300;

/** Every file this app stores: one name inside uploads/. */
export const UPLOAD_KEY = /^uploads\/[A-Za-z0-9][A-Za-z0-9\-_.]*$/;

const read = (name: (typeof VARIABLES)[number]) => process.env[name]?.trim() ?? "";

/** The names of the settings that are not set. Empty when uploads can work. */
export function missingStorageSettings(): string[] {
  return VARIABLES.filter((name) => !read(name));
}

function storage() {
  const missing = missingStorageSettings();
  if (missing.length > 0) {
    throw new HttpError(
      503,
      `Cloudflare R2 is not configured. Set ${missing.join(", ")} in the environment variables.`,
    );
  }
  const client = new AwsClient({
    accessKeyId: read("R2_ACCESS_KEY_ID"),
    secretAccessKey: read("R2_SECRET_ACCESS_KEY"),
    service: "s3",
    region: "auto",
    retries: 1,
  });
  const bucket = `https://${read("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com/${read("R2_BUCKET")}`;
  return { client, objectUrl: (key: string) => `${bucket}/${key}` };
}

const publicBase = () => read("R2_PUBLIC_URL").replace(/\/+$/, "");

/** The public address of a stored file. */
export function publicUrl(key: string): string {
  storage();
  return `${publicBase()}/${key}`;
}

/**
 * The key behind a public address, or null when it is not one of our uploads.
 * Strict, so that a wrong row can never delete some other file in the bucket.
 */
export function keyFromPublicUrl(url: string): string | null {
  const base = publicBase();
  if (!base || !url.startsWith(`${base}/`)) return null;
  const key = url.slice(base.length + 1);
  return UPLOAD_KEY.test(key) ? key : null;
}

/**
 * A link the browser can send one file to, straight to R2, so that files never
 * pass through this server. The file type is part of the signature: the upload
 * must use the same Content-Type.
 */
export async function signUpload(key: string, contentType: string) {
  const { client, objectUrl } = storage();
  const url = new URL(objectUrl(key));
  url.searchParams.set("X-Amz-Expires", String(LINK_SECONDS));

  const signed = await client.sign(url.toString(), {
    method: "PUT",
    headers: { "content-type": contentType },
    aws: { signQuery: true, allHeaders: true },
  });
  return {
    key,
    uploadUrl: signed.url,
    publicUrl: publicUrl(key),
    expiresInSeconds: LINK_SECONDS,
  };
}

export async function deleteObject(key: string) {
  const { client, objectUrl } = storage();
  const response = await client.fetch(objectUrl(key), {
    method: "DELETE",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`R2 answered ${response.status}`);
}
