"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CircleCheck, Github } from "lucide-react";
import { Mark } from "@/components/ui/mark";
import { SectionHeading } from "@/components/ui/section-heading";
import { scrollToTarget } from "@/components/ui/smooth-scroll";
import type { Project, ProjectWithSlug, ResolvedSectionMeta, SocialLinks } from "@/lib/content";
import type { UiText } from "@/lib/ui-text";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/** The address as a browser bar shows it: no protocol, no "www.", no last slash. */
const barUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const STATUS: Record<Project["status"], { label: string; dot: string }> = {
  DEPLOYED: { label: "Live", dot: "bg-live" },
  COMPLETED: { label: "Completed", dot: "bg-muted-foreground" },
  IN_PROGRESS: { label: "In progress", dot: "border border-foreground bg-marker" },
};

/**
 * A project's picture, filling its parent. Without one, or when it cannot be
 * loaded, it is a poster tile (the project's number, set large), so a project
 * with no image still looks finished.
 */
function ProjectPicture({ project, number, alt }: { project: Project; number: string; alt: string }) {
  const [failed, setFailed] = useState<string | null>(null);

  if (project.imageUrl && project.imageUrl !== failed) {
    return (
      <Image
        src={project.imageUrl}
        alt={alt}
        fill
        // Admin uploads can live on any host, so the optimizer is skipped
        // rather than failing on a domain missing from next.config.
        unoptimized
        sizes="(min-width: 1024px) 700px, 100vw"
        onError={() => setFailed(project.imageUrl ?? null)}
        className="object-cover transition-transform duration-700 ease-marker group-hover:scale-[1.04]"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex flex-col justify-between bg-wash p-5 text-foreground transition-colors duration-500 group-hover:bg-marker group-hover:text-marker-foreground"
    >
      <span className="font-mono text-xs font-medium tracking-[0.06em] uppercase">{project.category}</span>
      <span className="text-[clamp(5rem,9vw,8rem)] leading-[0.8] font-semibold tracking-[-0.07em] transition-transform duration-700 ease-marker group-hover:-translate-y-2">
        {number}
      </span>
    </div>
  );
}

/** The picture at the top of a project's own page. */
export function ProjectCover({ project, number }: { project: Project; number: string }) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-wash">
      <ProjectPicture project={project} number={number} alt={`${project.title} preview`} />
    </div>
  );
}

/** A browser window around a picture. Without an address only the dots show. */
function BrowserFrame({ url, children }: { url?: string | null; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex h-10 items-center gap-4 border-b border-border px-4">
        <span aria-hidden="true" className="flex shrink-0 gap-1.5">
          <i className="size-2.5 rounded-full border border-foreground bg-marker" />
          <i className="size-2.5 rounded-full bg-border" />
          <i className="size-2.5 rounded-full bg-border" />
        </span>
        {url ? <span className="truncate font-mono text-xs text-muted-foreground">{barUrl(url)}</span> : null}
      </div>
      <div className="relative aspect-[16/10] overflow-hidden bg-wash">{children}</div>
    </div>
  );
}

interface ProjectsProps {
  projects: ProjectWithSlug[];
  links: SocialLinks;
  heading: ResolvedSectionMeta;
  text: UiText;
}

export default function Projects({ projects, links, heading, text }: ProjectsProps) {
  return (
    <section id="projects" className="wrap py-24 md:py-28">
      <SectionHeading
        index={heading.index}
        label={heading.label}
        title={heading.title}
        subtitle={heading.subtitle ?? undefined}
        meta={`${pad(projects.length)} ${projects.length === 1 ? "project" : "projects"}`}
      />

      {projects.length > 0 ? <Showcase projects={projects} text={text} /> : null}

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
            className="transition-transform duration-500 ease-marker group-hover:translate-x-1.5 group-hover:-translate-y-1.5"
          />
        </a>
      ) : null}
    </section>
  );
}

/**
 * From lg up: a pinned panel on the left shows the project whose block is at the
 * middle of the screen, and the other blocks are dimmed. Below lg the panel is
 * gone and every block carries its own picture.
 *
 * The panel moves with CSS transitions, which globals.css switches off for
 * visitors who ask for less motion, so for them the picture simply changes.
 */
function Showcase({ projects, text }: { projects: ProjectWithSlug[]; text: UiText }) {
  const list = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  // Where the slider is. It runs ahead of `current` while the page scrolls to a
  // project, so pressing an arrow key five times moves five projects.
  const [slider, setSlider] = useState(0);
  // The project being scrolled to. The ones passed on the way there must not
  // pull the slider back; `until` is in case the visitor scrolls off elsewhere.
  const goal = useRef({ index: 0, until: 0 });
  // The pictures in the panel: the ones shown so far and their neighbours. The
  // next one is loaded before it is needed; the rest of a long list is not.
  const [mounted, setMounted] = useState<ReadonlySet<number>>(new Set([0, 1]));

  const total = projects.length;
  // The list can get shorter under an open page.
  const active = Math.min(current, total - 1);
  const aim = Math.min(slider, total - 1);

  useEffect(() => {
    const blocks = [...(list.current?.children ?? [])];
    // The root is squeezed to a line across the middle of the screen. The blocks
    // touch each other, so exactly one of them crosses it.
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.findLast((entry) => entry.isIntersecting);
        if (!hit) return;
        const index = blocks.indexOf(hit.target);
        setCurrent(index);
        if (index === goal.current.index || performance.now() > goal.current.until) {
          goal.current.until = 0;
          setSlider(index);
        }
        setMounted((before) => new Set([...before, index - 1, index, index + 1]));
      },
      { rootMargin: "-50% 0px" },
    );
    blocks.forEach((block) => observer.observe(block));
    return () => observer.disconnect();
  }, [total]);

  function jump(to: number) {
    const index = Math.max(0, Math.min(to, total - 1));
    const block = list.current?.children[index];
    if (!block) return;
    goal.current = { index, until: performance.now() + 1500 };
    setSlider(index);
    const { top, height } = block.getBoundingClientRect();
    // To its middle, or to its top when it is taller than the screen.
    scrollToTarget(window.scrollY + top + Math.min(0, (height - window.innerHeight) / 2));
  }

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] lg:gap-x-16">
      <div className="hidden lg:block">
        {/* As tall as the screen, so its middle stays level with the active
            block. The top padding is the navbar's height. */}
        <div className="sticky top-0 flex h-svh flex-col justify-center pt-16">
          {/* Narrower on a short screen, so the line below the picture always fits */}
          <div className="w-full max-w-[calc((100svh-15rem)*1.6)]">
            {/* The same picture and name are in the list, so readers skip these */}
            <div aria-hidden="true">
              <BrowserFrame url={projects[active].demoUrl}>
                {projects.map((project, i) =>
                  mounted.has(i) ? (
                    <div
                      key={project.id}
                      className={cn(
                        "absolute inset-0 transition-[opacity,transform] duration-700 ease-marker starting:opacity-0",
                        i < active && "-translate-y-6 scale-[1.03] opacity-0",
                        i > active && "translate-y-6 scale-[1.03] opacity-0",
                      )}
                    >
                      <ProjectPicture project={project} number={pad(i + 1)} alt="" />
                    </div>
                  ) : null,
                )}
              </BrowserFrame>
            </div>

            <div className="mt-5 flex items-center gap-5">
              <p aria-hidden="true" className="flex shrink-0 items-baseline gap-2">
                <span className="min-w-[1.2em] text-[clamp(3rem,4.6vw,4.25rem)] leading-none font-semibold tracking-[-0.06em]">
                  {pad(active + 1)}
                </span>
                <span className="font-mono text-sm text-muted-foreground">/ {pad(total)}</span>
              </p>
              <input
                type="range"
                min={1}
                max={total}
                value={aim + 1}
                onChange={(event) => jump(Number(event.target.value) - 1)}
                onKeyDown={(event) => {
                  // A slider's own up and down keys run against the page.
                  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
                  if (!step) return;
                  event.preventDefault();
                  jump(aim + step);
                }}
                aria-label="Jump to a project"
                aria-valuetext={`${aim + 1} of ${total}: ${projects[aim].title}`}
                className="progress-line"
                style={{ "--done": `${((active + 1) / total) * 100}%` } as React.CSSProperties}
              />
              <p aria-hidden="true" className="max-w-[45%] shrink-0 truncate font-medium">
                {projects[active].title}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div ref={list}>
        {projects.map((project, i) => (
          <ProjectBlock
            key={project.id}
            project={project}
            number={pad(i + 1)}
            total={pad(total)}
            dimmed={i !== active}
            text={text}
          />
        ))}
      </div>
    </div>
  );
}

interface ProjectBlockProps {
  project: ProjectWithSlug;
  number: string;
  total: string;
  dimmed: boolean;
  text: UiText;
}

function ProjectBlock({ project, number, total, dimmed, text }: ProjectBlockProps) {
  const status = STATUS[project.status];

  return (
    <article className="border-t border-border py-12 first:border-t-0 first:pt-0 lg:flex lg:min-h-[85svh] lg:flex-col lg:justify-center lg:py-16 lg:first:pt-16">
      {/* Only the contents dim: the dividers stay even. A block that holds the
          keyboard focus is never dimmed. */}
      <div
        className={cn(
          "transition-opacity duration-500 ease-marker focus-within:opacity-100",
          dimmed && "lg:not-focus-within:opacity-25",
        )}
      >
        <div className="mb-8 lg:hidden">
          <BrowserFrame url={project.demoUrl}>
            <ProjectPicture project={project} number={number} alt={`${project.title} preview`} />
          </BrowserFrame>
        </div>

        <div className="flex items-center justify-between gap-4">
          <p className="eyebrow">
            {number} / {total}
          </p>
          <p className="eyebrow flex items-center gap-2 text-foreground">
            <span aria-hidden="true" className={cn("size-2 rounded-full", status.dot)} />
            {status.label}
          </p>
        </div>

        <h3 className="mt-5 text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.045em] text-balance">
          <Link href={`/projects/${project.slug}`} className="link-draw">
            {project.featured ? <Mark>{project.title}</Mark> : project.title}
          </Link>
        </h3>

        {project.highlight ? (
          <p className="mt-4 flex items-start gap-2 font-medium">
            <CircleCheck aria-hidden="true" size={18} strokeWidth={1.75} className="mt-[0.3em] shrink-0" />
            {project.highlight}
          </p>
        ) : null}

        <p className="mt-5 text-[1.0625rem] leading-[1.65] whitespace-pre-line text-soft">{project.description}</p>

        {project.technologies.length > 0 ? (
          <ul aria-label="Built with" className="mt-6 flex flex-wrap gap-2">
            {project.technologies.map((technology) => (
              <li
                key={technology}
                className="rounded-full border border-border bg-wash px-3 py-1 font-mono text-[0.8125rem] leading-5"
              >
                {technology}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-3">
          {project.demoUrl ? (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${text["projects.visit"]}: ${project.title}`}
              className="btn btn-primary btn-sm"
            >
              {text["projects.visit"]} <ArrowUpRight size={16} strokeWidth={1.75} />
            </a>
          ) : null}
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${text["projects.code"]}: ${project.title}`}
              className="btn btn-sm"
            >
              <Github size={16} strokeWidth={1.75} /> {text["projects.code"]}
            </a>
          ) : null}
          <Link
            href={`/projects/${project.slug}`}
            aria-label={`${text["projects.view"]}: ${project.title}`}
            className={cn(
              "link-draw inline-flex items-center gap-1.5 py-2.5 text-[0.9375rem] font-medium",
              (project.demoUrl || project.githubUrl) && "ml-2",
            )}
          >
            {text["projects.view"]} <ArrowRight size={16} strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </article>
  );
}
