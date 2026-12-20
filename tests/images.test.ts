import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { driveImageAt, IMAGES, toDirectImageUrl } from "@/config/images";
import { parse } from "@/server/http";
import { siteConfigSchema } from "@/server/schemas/content";

const direct = "https://lh3.googleusercontent.com/d/abc_DEF-123";
const save = (photoUrl: string | null) =>
  parse(siteConfigSchema.partial(), { photoUrl, iconUrl: photoUrl });

describe("image links", () => {
  it.each([
    "https://drive.google.com/file/d/abc_DEF-123/view?usp=drive_link",
    " https://drive.google.com/file/d/abc_DEF-123/view?usp=sharing ",
    "https://drive.google.com/file/u/0/d/abc_DEF-123/preview",
    "https://drive.google.com/open?id=abc_DEF-123",
    "https://drive.google.com/uc?export=view&id=abc_DEF-123",
    "https://drive.usercontent.google.com/download?id=abc_DEF-123",
    direct,
  ])("makes %s direct", (link) => {
    expect(toDirectImageUrl(link)).toBe(direct);
    expect(save(link)).toEqual({ photoUrl: direct, iconUrl: direct });
  });

  it.each(["https://cdn.example.com/me.webp", "/assets/main.png.jpeg"])("keeps %s", (link) => {
    expect(save(link).photoUrl).toBe(link);
  });

  it("stores a blank link as none", () => {
    expect(save("  ").photoUrl).toBeNull();
    expect(save(null).photoUrl).toBeNull();
  });

  it.each([
    "https://drive.google.com/drive/folders/abc_DEF-123",
    "data:image/png;base64,iVBORw0KGgo=",
    "javascript:alert(1)",
    "//example.com/me.png",
    "me.png",
  ])("refuses %s", (link) => {
    expect(() => save(link)).toThrow();
  });

  it("asks Google for the width it needs, once", () => {
    expect(driveImageAt({ src: direct, width: 640 })).toBe(`${direct}=w640`);
    expect(driveImageAt({ src: `${direct}=s1600`, width: 640 })).toBe(`${direct}=w640`);
  });

  it("has a fallback file for each picture", () => {
    for (const { fallback } of Object.values(IMAGES)) {
      expect(existsSync(`public${fallback}`)).toBe(true);
    }
  });
});
