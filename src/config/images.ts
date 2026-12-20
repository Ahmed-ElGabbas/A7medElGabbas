/**
 * The main photo and the logo: the one place their addresses are set.
 *
 * To use another picture, change its `src`: a file in public/, an https URL, or a
 * Drive file through driveImage("its id"). A link saved in the admin (Site config)
 * wins over this one.
 *
 * `fallback` is a file in public/. It is shown when `src` cannot be loaded, so
 * the site never shows a broken picture.
 */
const DRIVE_IMAGE = "https://lh3.googleusercontent.com/d/";

/** The direct address of a Drive file. It must be shared as "Anyone with the link". */
const driveImage = (fileId: string) => `${DRIVE_IMAGE}${fileId}`;

export const IMAGES = {
  photo: {
    src: "/assets/main.png.jpeg",
    fallback: "/assets/main.png.jpeg",
  },
  icon: {
    src: "/images/logo.png",
    fallback: "/images/logo.png",
  },
} as const;

const DRIVE_HOSTS = ["drive.google.com", "docs.google.com", "drive.usercontent.google.com"];

/**
 * Turns any link to a Drive file into its direct image address, because a "view"
 * link opens a web page. Every other address is returned as it is, and so is a
 * Drive link that names no file, such as a folder.
 */
export function toDirectImageUrl(value: string): string {
  const link = value.trim();
  if (!URL.canParse(link)) return link;
  const { hostname, pathname, searchParams } = new URL(link);
  if (!DRIVE_HOSTS.includes(hostname)) return link;
  const id = /\/d\/([\w-]+)/.exec(pathname)?.[1] ?? searchParams.get("id");
  return id && /^[\w-]+$/.test(id) ? driveImage(id) : link;
}

/** Whether this is still a Drive web page, which no browser can show as a picture. */
export function isDrivePage(value: string): boolean {
  return URL.canParse(value) && DRIVE_HOSTS.includes(new URL(value).hostname);
}

export const isDriveImage = (src: string) => src.startsWith(DRIVE_IMAGE);

/** Asks Google for the picture at the width the screen needs, not the full file. */
export function driveImageAt({ src, width }: { src: string; width: number }): string {
  return `${src.replace(/=[^/]*$/, "")}=w${width}`;
}
