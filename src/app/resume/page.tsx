import type { Metadata } from "next";
import Header from "@/components/sections/header";
import Footer from "@/components/sections/footer";
import ResumeView from "@/components/sections/resume";
import { SmoothScroll } from "@/components/ui/smooth-scroll";
import { loadLinks, loadNav, loadProjects, loadResume, loadSite, withSlugs } from "@/lib/content";
import { resolveUiText } from "@/lib/ui-text";

// Read per request, like the other pages, so an edit in the admin shows at once.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const resume = await loadResume();
  const title = `Resume — ${resume.name}`;
  const description =
    resume.summary ?? resume.headline ?? `The resume of ${resume.name}: education, skills, experience and projects.`;
  return {
    title,
    description,
    alternates: { canonical: "/resume" },
    // Naming openGraph replaces the parent's, share image included.
    openGraph: { type: "profile", url: "/resume", title, description, images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
  };
}

export default async function ResumePage() {
  const [resume, site, links, nav, projects] = await Promise.all([
    loadResume(),
    loadSite(),
    loadLinks(),
    loadNav(),
    loadProjects(),
  ]);
  const text = resolveUiText(site.uiText);
  const base = (site.url ?? "https://www.ahmedelgabbas.me").replace(/\/$/, "");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: resume.name,
    jobTitle: resume.headline ?? undefined,
    description: resume.summary ?? undefined,
    url: `${base}/resume`,
    sameAs: resume.contacts.filter((c) => c.kind !== "email" && c.kind !== "phone" && c.href).map((c) => c.href),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <SmoothScroll />
      <div className="print:hidden">
        <Header
          home={false}
          resume
          navItems={nav}
          links={links}
          siteName={site.name}
          iconUrl={site.iconUrl}
          timeZone={site.timeZone}
          text={text}
          projects={withSlugs(projects).map(({ title, slug, category }) => ({ title, slug, category }))}
        />
      </div>
      <main className="min-h-screen">
        <ResumeView resume={resume} />
      </main>
      <div className="print:hidden">
        <Footer site={site} links={links} text={text} />
      </div>
    </>
  );
}
