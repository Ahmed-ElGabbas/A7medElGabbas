import { readFile } from "node:fs/promises";
import { join, normalize, sep } from "node:path";
import { ImageResponse } from "next/og";
import { driveImageAt, IMAGES, isDriveImage } from "@/config/images";
import { loadSite, loadStats } from "@/lib/content";

export const runtime = "nodejs";

export const alt = "Portfolio share image: name, role, key numbers and portrait";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

// Marker Signature colours. The image is drawn outside the page, so it cannot
// read the CSS variables: change them here when globals.css changes.
const PAPER = "#fcfcfa";
const INK = "#171717";
const MUTED = "#6b6b68";
const LINE = "#e4e4e0";
const MARKER = "#ffe45c";

type Weight = 500 | 600;

/**
 * Geist at the weights the site uses, fetched as TrueType (the image renderer
 * cannot read woff2). If Google Fonts cannot be reached the image still
 * renders, in the Geist Regular that ships with next/og.
 */
async function loadGeist(weight: Weight): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=Geist:wght@${weight}`, {
      cache: "force-cache",
    }).then((res) => res.text());
    const url = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(css)?.[1];
    if (!url) return null;
    const font = await fetch(url, { cache: "force-cache" });
    return font.ok ? await font.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/**
 * The portrait as something the renderer can load: a data URI, made from a remote
 * URL or from a file under /public. Anything that would resolve outside /public is
 * refused, since the path comes from the admin.
 *
 * Reading the file works wherever the server runs from the project folder. On
 * hosts that deploy the server code without /public beside it the read fails,
 * so the same file is then fetched over HTTP from the site's own address (the
 * one set in the admin, never the request's Host header, which a caller can
 * forge). It gives null when the picture cannot be had either way.
 */
async function loadPortrait(photoUrl: string, siteUrl: string | null): Promise<string | null> {
  if (/^https?:\/\//.test(photoUrl)) {
    try {
      const src = isDriveImage(photoUrl) ? driveImageAt({ src: photoUrl, width: 640 }) : photoUrl;
      const response = await fetch(src, { signal: AbortSignal.timeout(4000) });
      const type = response.headers.get("content-type") ?? "";
      // A private Drive file answers with a sign-in page, and WebP cannot be drawn.
      if (!response.ok || !/^image\/(png|jpeg)/.test(type)) return null;
      return `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString("base64")}`;
    } catch {
      return null;
    }
  }

  const type = /\.png$/i.test(photoUrl) ? "png" : "jpeg";
  const asDataUri = (bytes: Buffer) => `data:image/${type};base64,${bytes.toString("base64")}`;

  try {
    const root = join(process.cwd(), "public");
    const file = normalize(join(root, decodeURIComponent(photoUrl)));
    if (!file.startsWith(root + sep)) return null;
    return asDataUri(await readFile(file));
  } catch {
    /* not on disk here: try the site itself */
  }

  if (!siteUrl) return null;
  try {
    const response = await fetch(new URL(encodeURI(decodeURI(photoUrl)), siteUrl), {
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok || !response.headers.get("content-type")?.startsWith("image/")) return null;
    return asDataUri(Buffer.from(await response.arrayBuffer()));
  } catch {
    return null;
  }
}

/**
 * The link preview. Built from the same site config and stats the admin edits,
 * so a new name, role, photo or number shows up here too.
 */
export default async function Image() {
  const [site, stats, medium, semibold] = await Promise.all([
    loadSite(),
    loadStats(),
    loadGeist(500),
    loadGeist(600),
  ]);
  const portrait =
    (await loadPortrait(site.photoUrl, site.url)) ??
    (await loadPortrait(IMAGES.photo.fallback, site.url));

  // Same split as the hero: the last word of the name takes the marker.
  const cut = site.name.lastIndexOf(" ");
  const first = site.firstName ?? (cut > 0 ? site.name.slice(0, cut) : "");
  const last = site.firstName ? (site.lastName ?? "") : cut > 0 ? site.name.slice(cut + 1) : site.name;
  const role = site.title.replace(`${site.name} — `, "");
  const facts = [site.status, site.location].filter(Boolean).join("  /  ");
  const host = (site.url ?? "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  const fonts = [
    medium ? { name: "Geist", data: medium, weight: 500 as const, style: "normal" as const } : null,
    semibold ? { name: "Geist", data: semibold, weight: 600 as const, style: "normal" as const } : null,
  ].filter((font) => font !== null);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 56,
          gap: 56,
          backgroundColor: PAPER,
          color: INK,
          fontFamily: "Geist",
          fontWeight: 500,
        }}
      >
        {/* Words */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontSize: 17,
              letterSpacing: 1.6,
              textTransform: "uppercase",
            }}
          >
            <div
              style={{
                width: 13,
                height: 13,
                borderRadius: 7,
                backgroundColor: MARKER,
                border: `2px solid ${INK}`,
              }}
            />
            {facts}
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                fontSize: 138,
                fontWeight: 600,
                letterSpacing: -9,
                lineHeight: 0.98,
              }}
            >
              {first ? <span>{first}</span> : null}
              <span
                style={{
                  backgroundColor: MARKER,
                  padding: "0 18px 8px 12px",
                  marginLeft: -12,
                  borderRadius: 10,
                }}
              >
                {last}
              </span>
            </div>
            <div style={{ display: "flex", marginTop: 26, fontSize: 31, letterSpacing: -0.8 }}>{role}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", gap: 40, borderTop: `2px solid ${INK}`, paddingTop: 18 }}>
              {stats.slice(0, 4).map((stat) => (
                <div key={stat.id} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  <span style={{ fontSize: 42, fontWeight: 600, letterSpacing: -2.2, lineHeight: 1 }}>
                    {stat.value}
                  </span>
                  <span style={{ fontSize: 13, letterSpacing: 1.1, textTransform: "uppercase", color: MUTED }}>
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Portrait on its yellow block, whole, as on the site. Without a
            photo the block carries the address instead. */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 348 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              fontSize: 17,
              letterSpacing: 1.6,
              textTransform: "uppercase",
              color: MUTED,
            }}
          >
            {host}
          </div>

          <div style={{ display: "flex", position: "relative", width: 330, height: 474 }}>
            <div
              style={{
                position: "absolute",
                top: 18,
                left: 18,
                width: 312,
                height: 456,
                borderRadius: 14,
                backgroundColor: MARKER,
              }}
            />
            {portrait ? (
              <img
                src={portrait}
                alt=""
                width={312}
                height={456}
                style={{ position: "absolute", top: 0, left: 0, borderRadius: 14, objectFit: "cover", border: `1px solid ${LINE}` }}
              />
            ) : null}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: fonts.length > 0 ? fonts : undefined,
    },
  );
}
