"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MarkedText } from "@/components/ui/marked-text";
import { EASE, rise } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/utils";
import { resolveSkillCategoryIcon } from "@/lib/content-icons";
import type { PhilosophyQuote, ResolvedSectionMeta, SkillCategory } from "@/lib/content";

interface SkillsProps {
  categories: SkillCategory[];
  philosophyQuote: PhilosophyQuote | null;
  heading: ResolvedSectionMeta;
}

/** How a category is applied: summary, patterns and where it shows up. */
function Spotlight({ category }: { category: SkillCategory }) {
  const spotlight = category.spotlight;
  if (!spotlight) {
    return (
      <p className="text-[1.0625rem] leading-[1.6] text-soft">
        {category.skills.length} tools in this domain.
      </p>
    );
  }

  return (
    <>
      {spotlight.summary ? (
        <p className="text-[1.0625rem] leading-[1.6] text-soft">{spotlight.summary}</p>
      ) : null}

      {spotlight.patterns.length > 0 ? (
        <ul className="mt-6 text-[0.9375rem]">
          {spotlight.patterns.map((pattern) => (
            <li key={pattern} className="border-t border-foreground/15 py-2.5">
              {pattern}
            </li>
          ))}
        </ul>
      ) : null}

      {spotlight.primaryProject ? (
        <p className="mt-6 border-t border-foreground pt-4">
          <span className="eyebrow block text-soft">Seen in</span>
          <span className="mt-1 block font-medium">{spotlight.primaryProject}</span>
        </p>
      ) : null}
    </>
  );
}

export default function Skills({ categories, philosophyQuote, heading }: SkillsProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  // Falls back to the first category, which also covers the admin deleting the
  // one that was selected.
  const active = categories.find((c) => c.id === activeId) ?? categories[0] ?? null;

  return (
    <section id="skills" className="wrap py-24 md:py-28">
      <SectionHeading
        index={heading.index}
        label={heading.label}
        title={heading.title}
        subtitle={heading.subtitle ?? undefined}
        meta={categories.length > 0 ? `${String(categories.length).padStart(2, "0")} domains` : undefined}
      />

      {active ? (
        <div className="flex flex-wrap items-start gap-x-16 gap-y-10">
          {/* Every domain as a run-in list. Hover, focus or tap one to see how
              it is used. */}
          <div className="min-w-0 flex-[3_1_30rem] border-b border-border">
            {categories.map((category, i) => {
              const Icon = resolveSkillCategoryIcon(category.icon);
              const isActive = category.id === active.id;
              return (
                <motion.div
                  key={category.id}
                  {...rise(0.05 * i)}
                  onMouseEnter={() => setActiveId(category.id)}
                  className="border-t border-border py-6"
                >
                  <button
                    type="button"
                    onClick={() => setActiveId(category.id)}
                    onFocus={() => setActiveId(category.id)}
                    aria-pressed={isActive}
                    className="eyebrow flex items-center gap-2.5 py-1 text-foreground"
                  >
                    <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                    <span
                      className={cn(
                        "rounded-sm px-1 transition-colors duration-300",
                        isActive ? "bg-marker text-marker-foreground" : "bg-transparent",
                      )}
                    >
                      {category.title}
                    </span>
                  </button>
                  <p
                    className={cn(
                      "mt-3 text-[clamp(1.25rem,2vw,1.75rem)] leading-[1.3] font-medium tracking-[-0.03em] transition-colors duration-300",
                      isActive ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {category.skills.map((skill) => skill.name).join(", ")}
                  </p>

                  {/* On small screens the detail opens right under its row */}
                  <AnimatePresence initial={false}>
                    {isActive ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: EASE }}
                        className="overflow-hidden lg:hidden"
                      >
                        <div className="mt-5 rounded-xl bg-tint p-5">
                          <Spotlight category={category} />
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {/* On wide screens the detail stays in view beside the list */}
          <div className="sticky top-24 hidden min-w-0 flex-[2_1_22rem] rounded-xl bg-tint p-8 lg:block">
            <p className="eyebrow text-soft">In practice</p>
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                <h3 className="mt-3 mb-5 text-[1.75rem] leading-[1.15] font-semibold tracking-[-0.04em]">
                  {active.title}
                </h3>
                <Spotlight category={active} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      ) : null}

      {philosophyQuote?.quote ? (
        <motion.figure {...rise()} className="mt-20 max-w-5xl">
          <blockquote className="text-[clamp(1.625rem,2.8vw,2.5rem)] leading-[1.22] font-semibold tracking-[-0.04em] text-balance">
            <MarkedText text={philosophyQuote.quote} />
          </blockquote>
          {philosophyQuote.author ? (
            <figcaption className="eyebrow mt-6">{philosophyQuote.author}</figcaption>
          ) : null}
        </motion.figure>
      ) : null}
    </section>
  );
}
