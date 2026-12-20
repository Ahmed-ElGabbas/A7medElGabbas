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
 * The CV. On screen it uses the site's type and marker; printed (Download PDF
 * without an uploaded file), globals.css turns it into black on white, without
 * the navbar, the footer or the buttons, and keeps every entry on one page.
 */
export default function ResumeView({ resume }: { resume: PublicResume }) {
  return (
    <article className="resume wrap pt-32 pb-24 md:pt-40 md:pb-28">
      <motion.div {...rise()} className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link href="/" className="link-draw inline-flex items-center gap-2 py-2.5 font-medium">
          <ArrowLeft size={18} strokeWidth={1.75} /> Back to portfolio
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

      <header className="resume-head mt-10 border-t border-foreground pt-6 print:mt-0 print:pt-0">
        <p className="eyebrow text-foreground print:hidden">Resume</p>
        <h1 className="mt-6 overflow-hidden pb-[0.08em] text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.98] font-semibold tracking-[-0.06em] print:mt-0">
          <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1, ease: EASE }}>
            {resume.name}
          </motion.span>
        </h1>
        {resume.headline ? (
          <motion.p {...rise(0.1)} className="mt-4 text-[clamp(1.125rem,2vw,1.5rem)] leading-snug font-medium tracking-[-0.015em]">
            <span className="mark">{resume.headline}</span>
          </motion.p>
        ) : null}
        {resume.summary ? (
          <motion.p {...rise(0.15)} className="mt-5 max-w-[48rem] text-lg leading-[1.65] whitespace-pre-line text-soft">
            {resume.summary}
          </motion.p>
        ) : null}
        {resume.contacts.length > 0 ? (
          <motion.ul {...rise(0.2)} aria-label="Contact" className="mt-6 flex flex-wrap gap-x-6 gap-y-2.5">
            {resume.contacts.map((contact) => {
              const Icon = ICONS[contact.kind];
              const inner = (
                <>
                  <Icon aria-hidden="true" size={16} strokeWidth={1.75} className="shrink-0 text-muted-foreground" />
                  {contact.label}
                </>
              );
              return (
                <li key={contact.kind} className="font-mono text-[0.8125rem]">
                  {contact.href ? (
                    <a
                      href={contact.href}
                      {...(contact.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="link-draw inline-flex items-center gap-2 py-1"
                    >
                      {inner}
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-2 py-1">{inner}</span>
                  )}
                </li>
              );
            })}
          </motion.ul>
        ) : null}
      </header>

      {resume.sections.map((section, s) => (
        <motion.section
          key={section.key}
          {...rise()}
          aria-labelledby={`resume-${section.key}`}
          className="resume-section mt-16 grid gap-x-12 gap-y-6 border-t border-border pt-6 md:grid-cols-[13rem_minmax(0,1fr)] print:mt-5 print:gap-y-2 print:pt-3"
        >
          <h2 id={`resume-${section.key}`} className="eyebrow text-foreground md:pt-1">
            <span className="text-muted-foreground print:hidden">{String(s + 1).padStart(2, "0")} / </span>
            {section.title}
          </h2>
          <div className="flex flex-col gap-8 print:gap-3">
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
    </article>
  );
}

function Entry({ entry }: { entry: ResumeEntry }) {
  const where = [entry.subtitle, entry.location].filter(Boolean).join(" · ");
  return (
    <div className="resume-entry">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-[1.375rem] leading-[1.25] font-semibold tracking-[-0.025em] print:text-[1.125rem]">
          {entry.link ? (
            <a href={entry.link} target="_blank" rel="noopener noreferrer" className="link-draw inline-flex items-center gap-1.5">
              {entry.title}
              <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.75} className="print:hidden" />
            </a>
          ) : (
            entry.title
          )}
        </h3>
        {entry.period ? (
          <p className="font-mono text-[0.8125rem] whitespace-nowrap text-muted-foreground">{entry.period}</p>
        ) : null}
      </div>
      {where ? <p className="mt-1 font-medium text-soft">{where}</p> : null}
      {entry.detail ? <p className="mt-1.5 text-[0.9375rem] text-soft">{entry.detail}</p> : null}
      {entry.bullets.length > 0 ? (
        <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-[0.96875rem] leading-[1.65] text-soft marker:text-muted-foreground print:mt-1.5 print:gap-0.5">
          {entry.bullets.map((bullet, i) => (
            <li key={i}>{bullet}</li>
          ))}
        </ul>
      ) : null}
      {entry.tags.length > 0 ? (
        <ul aria-label="Built with" className="mt-3.5 flex flex-wrap gap-1.5 print:mt-1.5">
          {entry.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-border bg-wash px-2.5 py-[3px] font-mono text-xs leading-[1.125rem] text-soft"
            >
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
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-[11rem_minmax(0,1fr)] print:gap-y-1">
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
      <h3 className="text-[1.125rem] font-semibold tracking-[-0.02em]">{issuer}</h3>
      <ul className="mt-2 flex flex-col gap-1.5">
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
              <span className="font-mono text-[0.8125rem] whitespace-nowrap text-muted-foreground">{entry.period}</span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  ));
}
