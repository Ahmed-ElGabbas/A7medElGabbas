import Header from "@/components/sections/header";
import Hero from "@/components/sections/hero";
import About from "@/components/sections/about";
import Skills from "@/components/sections/skills";
import Experience from "@/components/sections/experience";
import Projects from "@/components/sections/projects";
import { GitHubActivity } from "@/components/sections/github-activity";
import Certificates from "@/components/sections/certificates";
import Contact from "@/components/sections/contact";
import Footer from "@/components/sections/footer";
import { SmoothScroll } from "@/components/ui/smooth-scroll";
import { resolveUiText } from "@/lib/ui-text";
import {
  loadAbout,
  loadCertificateCategories,
  loadCertificates,
  loadCertificateStats,
  loadExperience,
  loadLinks,
  loadNav,
  loadProjects,
  loadSectionMeta,
  loadSite,
  loadSkills,
  loadStats,
  loadTickerSkills,
  loadPhilosophyQuote,
  withSlugs,
} from "@/lib/content";

/**
 * Content is fetched here, on the server, once per request rather than per
 * section, and passed down as props. Every loader falls
 * back to src/data/portfolio.ts, so a backend outage or an unseeded database
 * still renders the full site. Because the reads are per request, the route can
 * never be prerendered; declaring that is clearer than letting Next.js infer it.
 */
export const dynamic = "force-dynamic";

/** The order sections take when the navigation does not mention them. */
const DEFAULT_ORDER = ["projects", "about", "experience", "skills", "certificates", "contact"];

export default async function Home() {
  const [
    site,
    links,
    nav,
    stats,
    about,
    categories,
    tickerSkills,
    philosophyQuote,
    experience,
    headings,
    projectRows,
    certificateItems,
    certificateCategories,
    certificateStats,
  ] = await Promise.all([
    loadSite(),
    loadLinks(),
    loadNav(),
    loadStats(),
    loadAbout(),
    loadSkills(),
    loadTickerSkills(),
    loadPhilosophyQuote(),
    loadExperience(),
    loadSectionMeta(),
    loadProjects(),
    loadCertificates(),
    loadCertificateCategories(),
    loadCertificateStats(),
  ]);

  const text = resolveUiText(site.uiText);
  const projectItems = withSlugs(projectRows);

  const sections: Record<string, React.ReactNode> = {
    about: <About key="about" about={about} heading={headings.about} />,
    skills: (
      <Skills
        key="skills"
        categories={categories}
        philosophyQuote={philosophyQuote}
        heading={headings.skills}
      />
    ),
    experience: (
      <Experience
        key="experience"
        experiences={experience.experiences}
        education={experience.education}
        futureGoals={experience.futureGoals}
        heading={headings.experience}
      />
    ),
    projects: (
      <Projects
        key="projects"
        projects={projectItems}
        links={links}
        heading={headings.projects}
        text={text}
        activity={<GitHubActivity url={links.github} text={text} />}
      />
    ),
    certificates: (
      <Certificates
        key="certificates"
        certificates={certificateItems}
        categories={certificateCategories}
        stats={certificateStats}
        heading={headings.certificates}
      />
    ),
    contact: <Contact key="contact" site={site} links={links} heading={headings.contact} text={text} />,
  };

  // The page follows the navigation: reorder the links in the admin and the
  // sections move with them. Anything the navigation leaves out still renders,
  // after the rest, so removing a link never deletes a section.
  const fromNav = nav.map((item) => item.href.replace("#", "")).filter((id) => id in sections);
  const order = [...new Set([...fromNav, ...DEFAULT_ORDER])];

  // Structured data: tells search engines and AI assistants who this page is
  // about, in their own vocabulary. Built from the same content as the page.
  const base = (site.url ?? "https://www.ahmedelgabbas.me").replace(/\/$/, "");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: site.name,
      url: base,
      image: new URL(site.photoUrl, base).toString(),
      jobTitle: site.title.replace(`${site.name} — `, ""),
      description: site.metaDescription,
      email: links.email || undefined,
      address: site.location ? { "@type": "PostalAddress", addressLocality: site.location } : undefined,
      alumniOf: experience.education.map((edu) => ({
        "@type": "CollegeOrUniversity",
        name: edu.institution,
      })),
      knowsAbout: categories.flatMap((category) => category.skills.map((skill) => skill.name)),
      sameAs: [links.github, links.linkedin, links.twitter, links.facebook].filter(Boolean),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // "<" is escaped so content edited in the admin can never close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <SmoothScroll />
      <Header
        navItems={nav}
        links={links}
        siteName={site.name}
        iconUrl={site.iconUrl}
        timeZone={site.timeZone}
        text={text}
        projects={projectItems.map(({ title, slug, category }) => ({ title, slug, category }))}
        resumeUrl={site.resumeUrl}
      />
      <main className="min-h-screen">
        <Hero site={site} links={links} stats={stats} tickerSkills={tickerSkills} text={text} />
        {order.map((id) => sections[id])}
      </main>
      <Footer site={site} links={links} text={text} />
    </>
  );
}
