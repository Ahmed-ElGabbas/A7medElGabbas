import type { MetadataRoute } from "next";
import { loadProjects, loadSite, withSlugs } from "@/lib/content";

/** The home page, the resume and one page per project. The address comes from the site config. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [site, projects] = await Promise.all([loadSite(), loadProjects()]);
  const base = (site.url ?? "https://www.ahmedelgabbas.me").replace(/\/$/, "");
  const lastModified = new Date();

  return [
    { url: base, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/resume`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    ...withSlugs(projects).map((project) => ({
      url: `${base}/projects/${project.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
