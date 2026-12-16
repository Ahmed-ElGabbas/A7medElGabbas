import type { Metadata, Viewport } from "next";
import { Caveat, Geist, Geist_Mono } from "next/font/google";
import { MotionProvider } from "@/components/ui/motion-provider";
import { stripMarks } from "@/components/ui/marked-text";
import { loadLinks, loadSite, loadTickerSkills } from "@/lib/content";
import "./globals.css";

// Marker Signature type: one sans for everything that is set, mono for what is
// filed, and a pen for the few handwritten notes.
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-geist-mono",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

/**
 * Title, description and the canonical URL come from the site config the admin
 * edits, so changing them there changes what search engines and link previews
 * show. The loaders fall back to src/data/portfolio.ts when the API is down.
 */
export async function generateMetadata(): Promise<Metadata> {
  const [site, links, ticker] = await Promise.all([loadSite(), loadLinks(), loadTickerSkills()]);
  const handle = links.twitter?.split("/").filter(Boolean).pop();
  const summary = stripMarks(site.headline ?? site.metaDescription);

  return {
    metadataBase: new URL(site.url ?? "https://www.ahmedelgabbas.me"),
    title: site.title,
    description: site.metaDescription,
    applicationName: `${site.name} Portfolio`,
    authors: [{ name: site.name, url: site.url ?? undefined }],
    creator: site.name,
    publisher: site.name,
    category: "technology",
    // The name, the roles and the skills from the belt: what people search for.
    keywords: [...new Set([site.name, ...site.roles, ...ticker.map((skill) => skill.label), "portfolio"])],
    alternates: { canonical: "/" },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
    // The share image comes from opengraph-image.tsx; Next adds it to both
    // the Open Graph and the Twitter tags.
    openGraph: {
      type: "profile",
      url: "/",
      title: site.title,
      description: summary,
      locale: "en_US",
      siteName: `${site.name} Portfolio`,
      firstName: site.firstName ?? undefined,
      lastName: site.lastName ?? undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: site.title,
      description: summary,
      creator: handle ? `@${handle}` : undefined,
    },
  };
}

// One colour, the ground of the site's default theme: the site does not
// follow the OS setting, so the browser chrome should not either.
export async function generateViewport(): Promise<Viewport> {
  const site = await loadSite();
  return { themeColor: site.defaultTheme === "dark" ? "#131313" : "#fcfcfa" };
}

/**
 * Runs before paint. The server has already rendered the site's default theme
 * as a class on <html>; this lays the visitor's own stored choice over it, in
 * either direction, so it never flashes the wrong one first.
 */
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light'){document.documentElement.classList.toggle('dark',t==='dark');}}catch(e){}})();`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = await loadSite();

  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} ${caveat.variable}${
        site.defaultTheme === "dark" ? " dark" : ""
      }`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="overflow-x-hidden antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
