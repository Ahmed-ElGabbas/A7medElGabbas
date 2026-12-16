import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Makes a path or URL safe to put in `src`/`href` whether or not it is already
 * encoded: "/a b.pdf" and "/a%20b.pdf" both come out as "/a%20b.pdf".
 */
export function safeUrl(url: string): string {
  try {
    return encodeURI(decodeURI(url));
  } catch {
    return url;
  }
}
