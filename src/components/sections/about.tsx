"use client";

import { motion } from "framer-motion";
import { MarkedText } from "@/components/ui/marked-text";
import { rise } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { resolveQuickFactIcon } from "@/lib/content-icons";
import type { AboutContent, ResolvedSectionMeta } from "@/lib/content";

interface AboutProps {
  about: AboutContent;
  heading: ResolvedSectionMeta;
}

export default function About({ about, heading }: AboutProps) {
  const hasFocus = Boolean(about.academicFocusTitle || about.academicFocusDescription);

  return (
    <section id="about" className="wrap py-24 md:py-28">
      <SectionHeading
        index={heading.index}
        label={heading.label}
        title={heading.title}
        subtitle={heading.subtitle ?? undefined}
      />

      <div className="flex flex-wrap gap-x-[4.5rem] gap-y-12">
        {/* The statement, then the highlights as a numbered list */}
        <div className="min-w-0 flex-[3_1_30rem]">
          {about.narrativeTitle ? (
            <motion.p
              {...rise()}
              className="text-[clamp(1.625rem,2.8vw,2.5rem)] leading-[1.22] font-semibold tracking-[-0.04em] text-balance"
            >
              <MarkedText text={about.narrativeTitle} />
            </motion.p>
          ) : null}

          {about.highlights.length > 0 ? (
            <ul className="mt-12 border-b border-border">
              {about.highlights.map((item, i) => (
                <motion.li
                  key={item}
                  {...rise(0.06 * i)}
                  className="flex items-baseline gap-5 border-t border-border py-4"
                >
                  <span className="eyebrow w-6 shrink-0">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[1.0625rem] leading-normal">{item}</span>
                </motion.li>
              ))}
            </ul>
          ) : null}
        </div>

        {/* The longer story */}
        {about.paragraphs.length > 0 ? (
          <div className="min-w-0 flex-[2_1_22rem] space-y-5 text-[1.0625rem] leading-[1.65] text-soft">
            {about.paragraphs.map((paragraph, i) => (
              <motion.p key={i} {...rise(0.08 * i)}>
                {paragraph}
              </motion.p>
            ))}
          </div>
        ) : null}
      </div>

      {/* Quick facts: a spec strip */}
      {about.quickFacts.length > 0 ? (
        <dl className="mt-16 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {about.quickFacts.map((fact, i) => {
            // Keyed on the row's own icon rather than its position, so facts
            // can be reordered in the admin without swapping glyphs.
            const Icon = resolveQuickFactIcon(fact.icon);
            return (
              <motion.div key={fact.id} {...rise(0.06 * i)} className="border-t border-foreground pt-4">
                <dt className="eyebrow flex items-center justify-between gap-3">
                  {fact.label}
                  <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                </dt>
                <dd className="mt-3 text-[1.375rem] leading-tight font-semibold tracking-[-0.03em]">
                  {fact.value}
                </dd>
                {fact.detail ? <dd className="mt-1 text-[0.9375rem] text-muted-foreground">{fact.detail}</dd> : null}
              </motion.div>
            );
          })}
        </dl>
      ) : null}

      {hasFocus ? (
        <motion.div
          {...rise()}
          className="mt-16 flex flex-wrap items-baseline gap-x-16 gap-y-3 rounded-xl bg-tint p-6 sm:p-10"
        >
          <div className="min-w-0 flex-[1_1_18rem]">
            <p className="eyebrow text-soft">Academic focus</p>
            {about.academicFocusTitle ? (
              <h3 className="mt-3 text-[clamp(1.5rem,2.4vw,2.125rem)] leading-[1.15] font-semibold tracking-[-0.04em]">
                {about.academicFocusTitle}
              </h3>
            ) : null}
          </div>
          {about.academicFocusDescription ? (
            <p className="min-w-0 flex-[1_1_22rem] text-[1.0625rem] leading-[1.6] text-soft">
              {about.academicFocusDescription}
            </p>
          ) : null}
        </motion.div>
      ) : null}
    </section>
  );
}
