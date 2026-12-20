"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Github, Globe } from "lucide-react";
import { ProjectStats } from "@/components/sections/project-stats";
import { Mark } from "@/components/ui/mark";
import { SectionHeading } from "@/components/ui/section-heading";
import { scrollToTarget } from "@/components/ui/smooth-scroll";
import type { Project, ProjectWithSlug, ResolvedSectionMeta, SocialLinks } from "@/lib/content";
import type { UiText } from "@/lib/ui-text";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/** The address as a browser bar shows it: no protocol, no "www.", no last slash. */
const barUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** What each status in the database is called here, and its dot with a faint ring. */
const STATUS: Record<Project["status"], { label: string; dot: string }> = {
  DEPLOYED: { label: "Live", dot: "bg-live ring-4 ring-live/15" },
  COMPLETED: { label: "Completed", dot: "bg-muted-foreground ring-4 ring-muted-foreground/15" },
  IN_PROGRESS: { label: "In Progress", dot: "bg-marker outline outline-foreground ring-4 ring-marker/40" },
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
        className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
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
      <div className="flex h-[2.375rem] items-center gap-[1.125rem] border-b border-border px-3.5">
        <span aria-hidden="true" className="flex shrink-0 gap-1.5">
          <i className="size-2 rounded-full border border-foreground bg-marker" />
          <i className="size-2 rounded-full bg-foreground/20" />
          <i className="size-2 rounded-full bg-foreground/20" />
        </span>
        {url ? <span className="truncate font-mono text-[0.71875rem] text-muted-foreground">{barUrl(url)}</span> : null}
      </div>
      <div className="relative aspect-[1200/630] overflow-hidden bg-wash">{children}</div>
    </div>
  );
}

interface ProjectsProps {
  projects: ProjectWithSlug[];
  links: SocialLinks;
  heading: ResolvedSectionMeta;
  text: UiText;
  /** Goes under the GitHub row. Rendered on the server, so it comes in as a slot. */
  activity?: React.ReactNode;
}

export default function Projects({ projects, links, heading, text, activity }: ProjectsProps) {
  return (
    <section id="projects" className="wrap py-24 md:py-28">
      <SectionHeading
        index={heading.index}
        label={heading.label}
        title={heading.title}
        subtitle={heading.subtitle ?? undefined}
        meta={`${pad(projects.length)} ${projects.length === 1 ? "project" : "projects"}`}
        className="mb-9 md:mb-9"
      />
      <ProjectStats projects={projects} />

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
      {activity}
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
    // The root is everything above the middle of the screen, however far up. The
    // last block that has reached into it is the one at the middle, also after a
    // jump right past the list.
    const reached = new Set<number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) reached.add(blocks.indexOf(target));
          else reached.delete(blocks.indexOf(target));
        }
        const index = Math.max(0, ...reached);
        setCurrent(index);
        if (index === goal.current.index || performance.now() > goal.current.until) {
          goal.current.until = 0;
          setSlider(index);
        }
        setMounted((before) => new Set([...before, index - 1, index, index + 1]));
      },
      { rootMargin: "1000000px 0px -50%" },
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
    // To its middle, or to its top when it is too tall for that. 24px and the
    // block's own padding keep its first line below the navbar.
    scrollToTarget(window.scrollY + top - Math.max(24, (window.innerHeight - height) / 2));
  }

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-x-16 2xl:gap-x-20">
      {/* 12vh down, but never under the navbar */}
      <div className="sticky top-[max(12vh,5rem)] hidden self-start lg:block">
        {/* The same picture, name and link are in the list, so readers and the
            Tab key skip this one */}
        <Link href={`/projects/${projects[active].slug}`} aria-hidden="true" tabIndex={-1} className="group block">
          <BrowserFrame url={projects[active].demoUrl}>
            {projects.map((project, i) =>
              mounted.has(i) ? (
                <div
                  key={project.id}
                  className={cn(
                    "absolute inset-0 transition-[opacity,scale] duration-700 ease-out starting:scale-[1.04] starting:opacity-0",
                    i !== active && "scale-[1.04] opacity-0",
                  )}
                >
                  <ProjectPicture project={project} number={pad(i + 1)} alt="" />
                </div>
              ) : null,
            )}
          </BrowserFrame>
        </Link>

        <div className="mt-6 flex items-center gap-5">
          <p aria-hidden="true" className="flex min-w-[6.75rem] shrink-0 items-baseline gap-1">
            <span className="text-[3.5rem] leading-none font-light tracking-[-0.04em]">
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
          <p aria-hidden="true" className="max-w-[40%] shrink-0 truncate text-sm text-muted-foreground">
            {projects[active].title}
          </p>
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

/** The buttons in a block: a little smaller than `btn-sm`, to suit its text. */
const BLOCK_BTN = "btn h-[2.625rem] gap-2 px-[1.125rem] text-sm";

function ProjectBlock({ project, number, total, dimmed, text }: ProjectBlockProps) {
  const status = STATUS[project.status];

  return (
    <article
      className={cn(
        "border-t border-border py-12 first:border-t-0 first:pt-0",
        "lg:flex lg:min-h-[62vh] lg:flex-col lg:justify-center lg:py-14 lg:first:border-t lg:first:pt-14",
        // Away from the middle of the screen a block is dimmed, unless it is
        // pointed at or holds the keyboard focus.
        "transition-opacity duration-500 ease-in-out",
        dimmed && "lg:not-hover:not-focus-within:opacity-[0.28]",
      )}
    >
      <div className="group mb-6 lg:hidden">
        <BrowserFrame url={project.demoUrl}>
          <ProjectPicture project={project} number={number} alt={`${project.title} preview`} />
        </BrowserFrame>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">
          {number} / {total}
        </p>
        <p className="flex items-center gap-2.5 font-mono text-xs leading-[1.125rem] whitespace-nowrap text-soft">
          <span aria-hidden="true" className={cn("size-[7px] rounded-full", status.dot)} />
          {status.label}
        </p>
      </div>

      <h3 className="mt-3 text-[clamp(1.5rem,1.1rem+1.2vw,2.15rem)] leading-[1.15] font-medium tracking-[-0.025em] text-balance">
        <Link href={`/projects/${project.slug}`} className="link-draw">
          {project.featured ? <Mark>{project.title}</Mark> : project.title}
        </Link>
      </h3>

      {project.highlight ? (
        <p className="mt-3.5 flex items-start gap-2 text-sm leading-[1.3125rem] font-medium">
          <BadgeCheck
            aria-hidden="true"
            size={16}
            strokeWidth={2}
            className="mt-[0.15625rem] shrink-0 text-muted-foreground"
          />
          {project.highlight}
        </p>
      ) : null}

      <p className="mt-4 max-w-[62ch] text-[0.96875rem] leading-[1.75] whitespace-pre-line text-soft">
        {project.description}
      </p>

      {project.technologies.length > 0 ? (
        <ul aria-label="Built with" className="mt-5 flex flex-wrap gap-1.5">
          {project.technologies.map((technology) => (
            <li
              key={technology}
              className="rounded-full border border-border bg-wash px-2.5 py-[3px] font-mono text-xs leading-[1.125rem] text-soft"
            >
              {technology}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        {project.demoUrl ? (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${text["projects.visit"]}: ${project.title}`}
            className={cn(BLOCK_BTN, "btn-primary")}
          >
            <Globe size={16} strokeWidth={2} /> {text["projects.visit"]}
          </a>
        ) : null}
        {project.githubUrl ? (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${text["projects.code"]}: ${project.title}`}
            className={BLOCK_BTN}
          >
            <Github size={16} strokeWidth={2} /> {text["projects.code"]}
          </a>
        ) : null}
        <Link
          href={`/projects/${project.slug}`}
          aria-label={`${text["projects.view"]}: ${project.title}`}
          className={cn(
            "link-draw inline-flex items-center gap-1.5 py-2.5 text-sm font-medium",
            (project.demoUrl || project.githubUrl) && "ml-2",
          )}
        >
          {text["projects.view"]} <ArrowRight size={16} strokeWidth={1.75} />
        </Link>
      </div>
    </article>
  );
}
