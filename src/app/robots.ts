import type { MetadataRoute } from "next";
import { loadSite } from "@/lib/content";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const site = await loadSite();
  const base = (site.url ?? "https://www.ahmedelgabbas.me").replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
