"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Download, Github, Globe, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { EASE, rise } from "@/components/ui/motion";
import type { PublicResume, ResumeContact, ResumeEntry } from "@/lib/content";

const ICONS: Record<ResumeContact["kind"], typeof Mail> = {
  email: Mail,
  phone: Phone,
  location: MapPin,
  website: Globe,
  github: Github,
  linkedin: Linkedin,
};

/**
 * The CV, as one framed sheet in the middle of the page: frosted glass over two
 * soft marker lights, with the actions above it. Printed (Download PDF without
 * an uploaded file), globals.css drops the glass, the lights and the frame and
 * leaves a plain black-on-white CV without the navbar, footer or buttons.
 */
export default function ResumeView({ resume }: { resume: PublicResume }) {
  return (
    <div className="resume-page relative isolate px-[1.125rem] pt-28 pb-20 sm:px-6 md:pt-36 md:pb-28 print:p-0">
      <div aria-hidden="true" className="resume-glow print:hidden" />

      <div className="mx-auto w-full max-w-[56rem]">
        <motion.div {...rise()} className="flex items-center justify-between gap-3 print:hidden">
          <Link href="/" className="btn btn-sm">
            <ArrowLeft size={16} strokeWidth={1.75} /> <span>
              Back<span className="max-[379px]:sr-only"> to portfolio</span>
            </span>
          </Link>
          {resume.pdfUrl ? (
            <a href={resume.pdfUrl} target="_blank" rel="noopener noreferrer" download className="btn btn-primary btn-sm">
              <Download size={16} strokeWidth={1.75} /> Download PDF
            </a>
          ) : (
            <button type="button" onClick={() => window.print()} className="btn btn-primary btn-sm">
              <Download size={16} strokeWidth={1.75} /> Download PDF
            </button>
          )}
        </motion.div>

        <motion.article
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.05 }}
          className="resume resume-sheet mt-6 px-5 py-8 sm:mt-8 sm:px-10 sm:py-11 md:px-14 md:py-14"
        >
          <header className="resume-head border-b border-(--sheet-line) pb-7 sm:pb-8 print:pb-3">
            <h1 className="text-[clamp(2.25rem,6vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.05em] [overflow-wrap:anywhere]">
              {resume.name}
            </h1>
            {resume.headline ? (
              <p className="mt-3.5 text-[clamp(1.0625rem,1.8vw,1.3125rem)] leading-snug font-medium tracking-[-0.015em]">
                <span className="mark">{resume.headline}</span>
              </p>
            ) : null}
            {resume.summary ? (
              <p className="mt-4 max-w-[44rem] text-[0.96875rem] leading-[1.7] whitespace-pre-line text-soft">{resume.summary}</p>
            ) : null}
            {resume.contacts.length > 0 ? (
              <ul aria-label="Contact" className="mt-5 flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:gap-x-5 sm:gap-y-1.5">
                {resume.contacts.map((contact) => {
                  const Icon = ICONS[contact.kind];
                  const inner = (
                    <>
                      <Icon aria-hidden="true" size={15} strokeWidth={1.75} className="resume-accent shrink-0" />
                      <span className="min-w-0 [overflow-wrap:anywhere]">{contact.label}</span>
                    </>
                  );
                  return (
                    <li key={contact.kind} className="font-mono text-[0.78125rem]">
                      {contact.href ? (
                        <a
                          href={contact.href}
                          {...(contact.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="link-draw inline-flex max-w-full items-center gap-2 py-1"
                        >
                          {inner}
                        </a>
                      ) : (
                        <span className="inline-flex max-w-full items-center gap-2 py-1">{inner}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </header>

          {resume.sections.map((section) => (
            <motion.section
              key={section.key}
              {...rise()}
              aria-labelledby={`resume-${section.key}`}
              className="resume-section grid gap-x-8 gap-y-3.5 border-b border-(--sheet-line) py-7 last:border-b-0 last:pb-0 sm:py-8 md:grid-cols-[10rem_minmax(0,1fr)] print:grid-cols-[8.5rem_minmax(0,1fr)] print:gap-x-5 print:py-3"
            >
              <h2 id={`resume-${section.key}`} className="md:pt-1">
                <span className="resume-label">{section.title}</span>
              </h2>
              <div className="flex min-w-0 flex-col gap-6 print:gap-2.5">
                {section.key === "skills" ? (
                  <Skills entries={section.entries} />
                ) : section.key === "certifications" ? (
                  <Certifications entries={section.entries} />
                ) : (
                  section.entries.map((entry) => <Entry key={entry.id} entry={entry} />)
                )}
              </div>
            </motion.section>
          ))}
        </motion.article>
      </div>
    </div>
  );
}

function Entry({ entry }: { entry: ResumeEntry }) {
  const where = [entry.subtitle, entry.location].filter(Boolean).join(" · ");
  return (
    <div className="resume-entry">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-[1.125rem] leading-[1.3] font-semibold tracking-[-0.02em]">
          {entry.link ? (
            <a href={entry.link} target="_blank" rel="noopener noreferrer" className="link-draw inline-flex items-center gap-1.5">
              {entry.title}
              <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.75} className="print:hidden" />
            </a>
          ) : (
            entry.title
          )}
        </h3>
        {entry.period ? (
          <p className="font-mono text-[0.75rem] whitespace-nowrap text-muted-foreground">{entry.period}</p>
        ) : null}
      </div>
      {where ? <p className="resume-where mt-0.5 text-[0.9375rem] font-medium">{where}</p> : null}
      {entry.detail ? <p className="mt-1 text-[0.90625rem] text-soft">{entry.detail}</p> : null}
      {entry.bullets.length > 0 ? (
        <ul className="resume-bullets mt-2.5 flex list-disc flex-col gap-1 pl-5 text-[0.9375rem] leading-[1.65] text-soft print:mt-1.5 print:gap-0.5">
          {entry.bullets.map((bullet, i) => (
            <li key={i}>{bullet}</li>
          ))}
        </ul>
      ) : null}
      {entry.tags.length > 0 ? (
        <ul aria-label="Built with" className="mt-3 flex flex-wrap gap-1.5 print:mt-1.5">
          {entry.tags.map((tag) => (
            <li key={tag} className="resume-pill">
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** One row per group: its name, then the skills. */
function Skills({ entries }: { entries: ResumeEntry[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-2.5 text-[0.9375rem] sm:grid-cols-[10rem_minmax(0,1fr)] print:gap-y-1">
      {entries.map((entry) => (
        <div key={entry.id} className="resume-entry contents">
          <dt className="font-semibold">{entry.title}</dt>
          <dd className="text-soft">{entry.tags.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Grouped by issuer, in the order they first appear. */
function Certifications({ entries }: { entries: ResumeEntry[] }) {
  const groups = new Map<string, ResumeEntry[]>();
  for (const entry of entries) {
    const issuer = entry.subtitle ?? "Other";
    groups.set(issuer, [...(groups.get(issuer) ?? []), entry]);
  }
  return [...groups].map(([issuer, list]) => (
    <div key={issuer} className="resume-entry">
      <h3 className="text-[1.0625rem] font-semibold tracking-[-0.02em]">{issuer}</h3>
      <ul className="mt-1.5 flex flex-col gap-1 text-[0.9375rem]">
        {list.map((entry) => (
          <li key={entry.id} className="flex flex-wrap items-baseline justify-between gap-x-6 text-soft">
            {entry.link ? (
              <a href={entry.link} target="_blank" rel="noopener noreferrer" className="link-draw">
                {entry.title}
              </a>
            ) : (
              <span>{entry.title}</span>
            )}
            {entry.period ? (
              <span className="font-mono text-[0.75rem] whitespace-nowrap text-muted-foreground">{entry.period}</span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  ));
}
