"use client";

import { motion } from "framer-motion";
import { rise } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";
import type {
  Education,
  Experience as ExperienceEntry,
  FutureGoals,
  ResolvedSectionMeta,
} from "@/lib/content";

interface ExperienceProps {
  experiences: ExperienceEntry[];
  education: Education[];
  futureGoals: FutureGoals | null;
  heading: ResolvedSectionMeta;
}

/**
 * "2024 — Present" is set as a big year with the rest in mono. A period that
 * does not start with a year is shown whole, in mono.
 */
function Period({ period }: { period: string }) {
  const match = /^(\d{4})\s*(.*)$/.exec(period.trim());
  if (!match) return <p className="eyebrow text-foreground">{period}</p>;
  return (
    <p className="flex items-baseline gap-3">
      <span className="text-[clamp(3.25rem,5vw,4.5rem)] leading-none font-semibold tracking-[-0.06em]">
        {match[1]}
      </span>
      {match[2] ? <span className="eyebrow">{match[2]}</span> : null}
    </p>
  );
}

export default function Experience({ experiences, education, futureGoals, heading }: ExperienceProps) {
  return (
    <section id="experience" className="wrap py-24 md:py-28">
      <SectionHeading
        index={heading.index}
        label={heading.label}
        title={heading.title}
        subtitle={heading.subtitle ?? undefined}
        meta={
          experiences.length > 0
            ? `${String(experiences.length).padStart(2, "0")} ${experiences.length === 1 ? "role" : "roles"}`
            : undefined
        }
      />

      {experiences.length > 0 ? (
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {experiences.map((exp, i) => (
            <motion.article
              key={exp.id}
              {...rise(0.08 * i)}
              className="flex flex-col border-t border-foreground pt-5"
            >
              <Period period={exp.period} />
              <h3 className="mt-6 text-2xl leading-[1.25] font-semibold tracking-[-0.03em]">{exp.role}</h3>
              <p className="eyebrow mt-2 text-foreground">{exp.company}</p>
              <p className="mt-4 text-base leading-[1.6] text-muted-foreground">{exp.description}</p>
              {exp.technologies.length > 0 ? (
                <p className="mt-auto pt-5 font-mono text-[0.8125rem] leading-5">
                  {exp.technologies.join(", ")}
                </p>
              ) : null}
            </motion.article>
          ))}
        </div>
      ) : null}

      {education.length > 0 || futureGoals ? (
        <motion.div
          {...rise()}
          className="mt-16 flex flex-wrap gap-x-16 gap-y-10 rounded-xl bg-tint p-6 sm:p-10 lg:p-12"
        >
          {education.length > 0 ? (
            <div className="min-w-0 flex-[3_1_28rem] space-y-10">
              {education.map((edu) => (
                <article key={edu.id}>
                  <p className="eyebrow text-soft">
                    Education / {edu.period}
                    {edu.gpa ? ` / ${edu.gpa}` : ""}
                  </p>
                  <h3 className="mt-3 text-[clamp(1.625rem,2.6vw,2.25rem)] leading-[1.15] font-semibold tracking-[-0.04em]">
                    {edu.degree}
                  </h3>
                  <p className="mt-2 font-medium">{edu.institution}</p>
                  {edu.description ? (
                    <p className="mt-3 max-w-2xl leading-[1.6] text-soft">{edu.description}</p>
                  ) : null}
                  {/* Rendered from edu.courses, so courses edited in the admin
                      actually appear here. */}
                  {edu.courses.length > 0 ? (
                    <p className="mt-4 font-mono text-[0.8125rem] leading-5">{edu.courses.join(", ")}</p>
                  ) : null}
                </article>
              ))}
            </div>
          ) : null}

          {futureGoals ? (
            <div className="min-w-0 flex-[2_1_20rem]">
              <p className="eyebrow text-soft">Next</p>
              <h3 className="mt-3 text-[1.375rem] leading-[1.25] font-semibold tracking-[-0.03em]">
                {futureGoals.title}
              </h3>
              {futureGoals.description ? (
                <p className="mt-3 text-[0.9375rem] leading-[1.6] text-soft">{futureGoals.description}</p>
              ) : null}
              {futureGoals.items.length > 0 ? (
                <ul className="mt-5 border-b border-foreground">
                  {futureGoals.items.map((goal) => (
                    <li key={goal} className="border-t border-foreground py-2.5">
                      {goal}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </motion.div>
      ) : null}
    </section>
  );
}
