"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { Mark } from "@/components/ui/mark";
import { EASE } from "@/components/ui/motion";
import { PenStar } from "@/components/ui/pen";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Project, ProjectWithSlug, ResolvedSectionMeta, SocialLinks } from "@/lib/content";
import type { UiText } from "@/lib/ui-text";

const ALL = "All";
const pad = (n: number) => String(n).padStart(2, "0");

interface ProjectsProps {
  projects: ProjectWithSlug[];
  categories: string[];
  links: SocialLinks;
  heading: ResolvedSectionMeta;
  text: UiText;
}

/**
 * The picture at the top of a card. With a screenshot it shows the screenshot;
 * without one it is a poster tile (the project's number, set large) that turns
 * yellow on hover, so a project with no image still looks finished.
 */
export function ProjectCover({ project, number }: { project: Project; number: string }) {
  if (project.imageUrl) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-wash">
        <Image
          src={project.imageUrl}
          alt={`${project.title} preview`}
          fill
          // Admin uploads can live on any host, so the optimizer is skipped
          // rather than failing on a domain missing from next.config.
          unoptimized
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.04]"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-xl bg-wash p-5 text-foreground transition-colors duration-500 group-hover:bg-marker group-hover:text-marker-foreground"
    >
      <span className="font-mono text-xs font-medium tracking-[0.06em] uppercase">{project.category}</span>
      <span className="text-[clamp(5rem,9vw,8rem)] leading-[0.8] font-semibold tracking-[-0.07em] transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:-translate-y-2">
        {number}
      </span>
    </div>
  );
}

export default function Projects({ projects, categories, links, heading, text }: ProjectsProps) {
  const [filter, setFilter] = useState(ALL);

  // An admin can rename or delete the category of the selected tab, which would
  // otherwise leave the grid empty with no way back to "All".
  const filters = [ALL, ...categories];
  const active = filters.includes(filter) ? filter : ALL;
  const shown = active === ALL ? projects : projects.filter((p) => p.category === active);
  const featured = projects.filter((p) => p.featured).length;

  return (
    <section id="projects" className="wrap py-24 md:py-28">
      <SectionHeading
        index={heading.index}
        label={heading.label}
        title={heading.title}
        subtitle={heading.subtitle ?? undefined}
        meta={`Showing ${pad(shown.length)} of ${pad(projects.length)}`}
      />

      <div className="mb-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div role="group" aria-label="Filter projects by type" className="flex flex-wrap gap-2">
          {filters.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setFilter(category)}
              aria-pressed={active === category}
              className="tab"
            >
              {category}
              <span>
                {pad(category === ALL ? projects.length : projects.filter((p) => p.category === category).length)}
              </span>
            </button>
          ))}
        </div>

        {featured > 0 ? (
          <p className="pen flex items-center gap-2.5">
            <PenStar size={26} /> = featured
          </p>
        ) : null}
      </div>

      <motion.div layout className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((project) => {
            // Numbered by position in the full list, so a project keeps its
            // number when the filter changes.
            const number = pad(projects.indexOf(project) + 1);
            return (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="group flex flex-col"
              >
                {/* The picture is a second way into the page; the title link is
                    the one keyboards and screen readers get. */}
                <Link href={`/projects/${project.slug}`} tabIndex={-1} aria-hidden="true">
                  <ProjectCover project={project} number={number} />
                </Link>

                <p className="eyebrow mt-5">
                  {number} / {project.category}
                  {project.featured ? " / Featured" : ""}
                </p>

                <h3 className="mt-2.5 flex items-center gap-2.5 text-[1.75rem] leading-[1.2] font-semibold tracking-[-0.035em]">
                  {project.featured ? <PenStar /> : null}
                  <Link href={`/projects/${project.slug}`} className="link-draw">
                    {project.featured ? <Mark>{project.title}</Mark> : project.title}
                  </Link>
                </h3>

                <p className="mt-3 text-base leading-[1.55] text-muted-foreground">{project.description}</p>

                {project.technologies.length > 0 ? (
                  <p className="mt-3 font-mono text-[0.8125rem] leading-5">{project.technologies.join(", ")}</p>
                ) : null}

                <div className="mt-auto flex flex-wrap gap-x-6 pt-4 text-[0.9375rem] font-medium">
                  <Link
                    href={`/projects/${project.slug}`}
                    aria-label={`${text["projects.view"]}: ${project.title}`}
                    className="link-draw inline-flex items-center gap-1.5 py-2.5"
                  >
                    {text["projects.view"]} <ArrowRight size={16} strokeWidth={1.75} />
                  </Link>
                  {project.demoUrl ? (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-draw inline-flex items-center gap-1.5 py-2.5"
                      >
                        Live demo <ArrowUpRight size={16} strokeWidth={1.75} />
                      </a>
                    ) : null}
                    {project.githubUrl ? (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-draw inline-flex items-center gap-1.5 py-2.5"
                      >
                        <Github size={16} strokeWidth={1.75} /> Source code
                      </a>
                    ) : null}
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* One row out to the rest of the work */}
      {links.github ? (
        <a
          href={links.github}
          target="_blank"
          rel="noopener noreferrer"
          className="group -mx-4 mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 rounded-xl border-y border-border px-4 py-6 transition-colors duration-300 hover:border-marker hover:bg-marker hover:text-marker-foreground"
        >
          <span className="flex items-center gap-4 text-[clamp(1.5rem,3.2vw,2.75rem)] leading-[1.15] font-semibold tracking-[-0.045em]">
            <Github className="size-[0.85em]" strokeWidth={1.5} /> {text["projects.more"]}
          </span>
          <ArrowUpRight
            size={36}
            strokeWidth={1.25}
            className="transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:translate-x-1.5 group-hover:-translate-y-1.5"
          />
        </a>
      ) : null}
    </section>
  );
}
