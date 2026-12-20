"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { ProjectCover } from "@/components/sections/projects";
import { Mark } from "@/components/ui/mark";
import { MarkedText } from "@/components/ui/marked-text";
import { EASE, rise } from "@/components/ui/motion";
import { PenStar } from "@/components/ui/pen";
import { StatusBadge } from "@/components/ui/status-badge";
import type { ProjectWithSlug } from "@/lib/content";
import type { UiText } from "@/lib/ui-text";

interface ProjectDetailProps {
  project: ProjectWithSlug;
  number: string;
  next: ProjectWithSlug | null;
  text: UiText;
}

/**
 * The write-up is plain text from the admin: blank lines split paragraphs, a
 * line that starts with "## " is a heading, and ==words== take the marker.
 */
function Body({ body }: { body: string }) {
  // A heading does not need a blank line after it: its block is split into the
  // heading line and whatever text follows.
  const parts = body
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .flatMap((block) => {
      if (!block.startsWith("## ")) return [{ heading: false, text: block }];
      const [first, ...rest] = block.split("\n");
      const after = rest.join("\n").trim();
      return [{ heading: true, text: first.slice(3).trim() }, ...(after ? [{ heading: false, text: after }] : [])];
    });

  return (
    <div className="flex flex-col gap-5">
      {parts.map((part, i) =>
        part.heading ? (
          <h2 key={i} className="mt-6 text-[1.75rem] leading-[1.2] font-semibold tracking-[-0.035em] first:mt-0">
            {part.text}
          </h2>
        ) : (
          <p key={i} className="text-lg leading-[1.65] whitespace-pre-line text-soft">
            <MarkedText text={part.text} />
          </p>
        ),
      )}
    </div>
  );
}

export default function ProjectDetail({ project, number, next, text }: ProjectDetailProps) {
  const gallery = project.gallery ?? [];

  return (
    <article className="wrap pt-32 pb-24 md:pt-40 md:pb-28">
      <motion.div {...rise()}>
        <Link href="/#projects" className="link-draw inline-flex items-center gap-2 py-2.5 font-medium">
          <ArrowLeft size={18} strokeWidth={1.75} /> All projects
        </Link>
      </motion.div>

      <p className="eyebrow mt-10 border-t border-foreground pt-4 text-foreground">
        {number} / {project.category}
        {project.featured ? " / Featured" : ""}
      </p>

      <h1 className="mt-8 overflow-hidden pb-[0.08em] text-[clamp(2.75rem,8vw,7rem)] leading-[0.98] font-semibold tracking-[-0.06em] text-balance">
        <motion.span
          className="block"
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          transition={{ duration: 1, ease: EASE }}
        >
          {project.featured ? <Mark delay={0.6}>{project.title}</Mark> : project.title}
        </motion.span>
      </h1>

      <div className="mt-12 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <motion.p {...rise(0.1)} className="max-w-[44rem] text-[clamp(1.25rem,2.2vw,1.625rem)] leading-[1.45] tracking-[-0.015em]">
          {project.description}
        </motion.p>

        <motion.dl {...rise(0.2)} className="flex flex-col gap-6 lg:border-l lg:border-border lg:pl-8">
          <div>
            <dt className="eyebrow">Type</dt>
            <dd className="mt-1.5 flex items-center gap-2 font-medium">
              {project.featured ? <PenStar size={20} /> : null}
              {project.category}
            </dd>
          </div>
          <div>
            <dt className="eyebrow">Status</dt>
            <dd className="mt-1.5 flex">
              <StatusBadge status={project.status} />
            </dd>
          </div>
          {project.technologies.length > 0 ? (
            <div>
              <dt className="eyebrow">Built with</dt>
              <dd className="mt-1.5 font-mono text-[0.8125rem] leading-6">{project.technologies.join(", ")}</dd>
            </div>
          ) : null}
          {project.demoUrl || project.githubUrl ? (
            <div className="flex flex-col items-start gap-3">
              {project.demoUrl ? (
                <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                  Live demo <ArrowUpRight size={16} strokeWidth={1.75} />
                </a>
              ) : null}
              {project.githubUrl ? (
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
                  <Github size={16} strokeWidth={1.75} /> Source code
                </a>
              ) : null}
            </div>
          ) : null}
        </motion.dl>
      </div>

      {/* The cover: the screenshot when there is one, the numbered poster when not */}
      <motion.div {...rise(0.15)} className="group mt-14 [&>div]:aspect-[16/9] max-sm:[&>div]:aspect-[4/3]">
        <ProjectCover project={project} number={number} />
      </motion.div>

      {project.body?.trim() ? (
        <motion.div {...rise()} className="mx-auto mt-16 max-w-[44rem]">
          <Body body={project.body} />
        </motion.div>
      ) : null}

      {gallery.length > 0 ? (
        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {gallery.map((src, i) => (
            <motion.div
              key={src}
              {...rise(0.05 * (i % 2))}
              className="relative aspect-[4/3] overflow-hidden rounded-xl bg-wash"
            >
              <Image
                src={src}
                alt={`${project.title}, preview ${i + 1}`}
                fill
                unoptimized
                sizes="(min-width: 640px) 50vw, 100vw"
                className="object-contain"
              />
            </motion.div>
          ))}
        </div>
      ) : null}

      <div className="mt-20 flex flex-col gap-4">
        {next ? (
          <Link
            href={`/projects/${next.slug}`}
            className="group -mx-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 rounded-xl border-y border-border px-4 py-6 transition-colors duration-300 hover:border-marker hover:bg-marker hover:text-marker-foreground"
          >
            <span className="flex flex-col gap-1">
              <span className="eyebrow text-current">Next project</span>
              <span className="text-[clamp(1.5rem,3.2vw,2.75rem)] leading-[1.15] font-semibold tracking-[-0.045em]">
                {next.title}
              </span>
            </span>
            <ArrowRight
              size={36}
              strokeWidth={1.25}
              className="transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:translate-x-1.5"
            />
          </Link>
        ) : null}

        <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-lg text-muted-foreground">
          Have something like this in mind?
          <Link href="/#contact" className="btn btn-primary btn-sm">
            {text["nav.cta"]} <ArrowRight size={16} strokeWidth={1.75} className="go" />
          </Link>
        </p>
      </div>
    </article>
  );
}
