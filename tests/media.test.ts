import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parse } from "@/server/http";
import { registerSchema, uploadSchema } from "@/server/schemas/media";
import { mediaStatus, startUpload } from "@/server/services/media";
import { deleteObject, keyFromPublicUrl } from "@/server/storage";

const file = { contentType: "image/png", originalFilename: "me.png", size: 1000 };

beforeEach(() => {
  vi.stubEnv("R2_ACCOUNT_ID", "account");
  vi.stubEnv("R2_ACCESS_KEY_ID", "key-id");
  vi.stubEnv("R2_SECRET_ACCESS_KEY", "not-a-real-secret");
  vi.stubEnv("R2_BUCKET", "bucket");
  vi.stubEnv("R2_PUBLIC_URL", "https://cdn.example.com/");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("upload link", () => {
  it("goes to a random name in uploads/, and covers the file type", async () => {
    const link = await startUpload(parse(uploadSchema, file));
    const url = new URL(link.uploadUrl);

    expect(link.key).toMatch(/^uploads\/[a-z0-9]+-[a-f0-9]{8}\.png$/);
    expect(link.publicUrl).toBe(`https://cdn.example.com/${link.key}`);
    expect(url.origin + url.pathname).toBe(
      `https://account.r2.cloudflarestorage.com/bucket/${link.key}`,
    );
    expect(url.searchParams.get("X-Amz-Expires")).toBe("300");
    expect(url.searchParams.get("X-Amz-SignedHeaders")).toBe("content-type;host");
    expect(link.uploadUrl).not.toContain("not-a-real-secret");
  });

  it("is refused with a clear message when a setting is missing", async () => {
    vi.stubEnv("R2_BUCKET", " ");
    expect(mediaStatus()).toMatchObject({ configured: false, missing: ["R2_BUCKET"] });
    await expect(startUpload(parse(uploadSchema, file))).rejects.toMatchObject({ status: 503 });
  });

  it.each([
    { contentType: "text/html" },
    { contentType: "image/png\n" },
    { size: 25 * 1024 * 1024 + 1 },
    { size: 0 },
    { originalFilename: " " },
  ])("is refused for %o", (change) => {
    expect(() => parse(uploadSchema, { ...file, ...change })).toThrow();
  });
});

describe("stored files", () => {
  it("only recognises our own uploads", () => {
    expect(keyFromPublicUrl("https://cdn.example.com/uploads/a-1.png")).toBe("uploads/a-1.png");
    for (const url of [
      "https://cdn.example.com/backups/db.sql",
      "https://cdn.example.com/uploads/../secret",
      "https://cdn.example.com.evil.test/uploads/a.png",
      "/assets/a.png",
    ]) {
      expect(keyFromPublicUrl(url)).toBeNull();
    }
  });

  it.each(["other/a.png", "/uploads/a.png", "uploads/../a", "uploads/a/b.png"])(
    "cannot register the key %s",
    (key) => {
      expect(() => parse(registerSchema, { ...file, kind: "IMAGE", key })).toThrow();
    },
  );

  it("reports a delete that R2 refused", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 403 }));
    await expect(deleteObject("uploads/a.png")).rejects.toThrow("403");
  });
});
