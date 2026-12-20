import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/sections/header";
import Footer from "@/components/sections/footer";
import ProjectDetail from "@/components/sections/project-detail";
import { SmoothScroll } from "@/components/ui/smooth-scroll";
import { loadLinks, loadNav, loadProjects, loadSite, withSlugs } from "@/lib/content";
import { resolveUiText } from "@/lib/ui-text";

// Read per request, like the home page, so an edit in the admin shows at once.
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

async function findProject(slug: string) {
  const projects = withSlugs(await loadProjects());
  const index = projects.findIndex((project) => project.slug === slug);
  return { projects, index };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const [{ projects, index }, site] = await Promise.all([findProject(slug), loadSite()]);
  if (index < 0) return { title: "Project not found" };

  const project = projects[index];
  const title = `${project.title} — ${site.name}`;
  // Link previews cannot show an SVG, so a vector cover falls back to the
  // site's generated card.
  const shareImage =
    project.imageUrl && !/\.svg(\?|$)/i.test(project.imageUrl) ? project.imageUrl : "/opengraph-image";
  return {
    title,
    description: project.description,
    alternates: { canonical: `/projects/${slug}` },
    // Setting openGraph here replaces the parent's, share image included, so
    // the image is named again.
    openGraph: {
      type: "article",
      url: `/projects/${slug}`,
      title,
      description: project.description,
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.description,
      images: [shareImage],
    },
  };
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const [{ projects, index }, site, links, nav] = await Promise.all([
    findProject(slug),
    loadSite(),
    loadLinks(),
    loadNav(),
  ]);
  if (index < 0) notFound();

  const project = projects[index];
  const text = resolveUiText(site.uiText);
  const base = (site.url ?? "https://www.ahmedelgabbas.me").replace(/\/$/, "");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.description,
    url: `${base}/projects/${slug}`,
    image: project.imageUrl ? new URL(project.imageUrl, base).toString() : undefined,
    keywords: project.technologies.join(", ") || undefined,
    author: { "@type": "Person", name: site.name, url: base },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <SmoothScroll />
      <Header
        home={false}
        navItems={nav}
        links={links}
        siteName={site.name}
        iconUrl={site.iconUrl}
        timeZone={site.timeZone}
        text={text}
        projects={projects.map(({ title, slug: s, category }) => ({ title, slug: s, category }))}
        resumeUrl={site.resumeUrl}
      />
      <main className="min-h-screen">
        <ProjectDetail
          project={project}
          number={String(index + 1).padStart(2, "0")}
          next={projects.length > 1 ? projects[(index + 1) % projects.length] : null}
          text={text}
        />
      </main>
      <Footer site={site} links={links} text={text} />
    </>
  );
}
