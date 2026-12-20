"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";
import { driveImageAt, isDriveImage } from "@/config/images";

type SiteImageProps = Omit<ImageProps, "src" | "loader" | "unoptimized" | "onError"> & {
  src: string;
  /** A file in public/, shown when `src` cannot be loaded. */
  fallback: string;
};

/**
 * The main photo or the logo, from the address set in src/config/images.ts or the
 * admin. Google resizes Drive pictures itself. Anything else is loaded as it is:
 * the address can be on any host, and Vercel Services answers 404 for Next.js's
 * own image optimizer.
 */
export function SiteImage({ src, fallback, alt, ...props }: SiteImageProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const current = failed === src ? fallback : src;
  const drive = isDriveImage(current);

  return (
    <Image
      {...props}
      key={current}
      src={current}
      alt={alt}
      loader={drive ? driveImageAt : undefined}
      unoptimized={!drive}
      onError={() => setFailed(src)}
    />
  );
}
