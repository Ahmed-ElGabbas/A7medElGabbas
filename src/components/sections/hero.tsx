"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Github,
  Linkedin,
  Twitter,
  Facebook,
  Mail,
  Download,
  ArrowUpRight,
} from "lucide-react";
import { Ticker } from "@/components/ui/ticker";
import { cn } from "@/lib/utils";
import type { SiteConfig, SocialLinks, Stat, TickerSkill } from "@/lib/content";

interface HeroProps {
  site: SiteConfig;
  links: SocialLinks;
  stats: Stat[];
  tickerSkills: TickerSkill[];
}

/* ------------------------------------------------------------------ */
/* Ember motion: one curve, 80ms a step                                 */
/* ------------------------------------------------------------------ */
const EASE = [0.16, 1, 0.3, 1] as const;
const step = (i: number) => i * 0.08;

/** Fades an element up 20px. For copy, buttons and stat rows. */
const rise = (i: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, ease: EASE, delay: step(i) },
});

/** One line of display type that punches up from behind a mask. */
function Line({ i, children }: { i: number; children: ReactNode }) {
  return (
    <span className="block overflow-hidden pt-[0.05em]">
      <motion.span
        className="block"
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        transition={{ duration: 1.1, ease: EASE, delay: step(i) }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Role rotator                                                        */
/* ------------------------------------------------------------------ */
function RoleRotator({ roles, className }: { roles: string[]; className?: string }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    // Guard the interval: with zero roles (a cleared admin field) a naive
    // modulo would set state to NaN and render nothing.
    if (roles.length === 0) return;
    const interval = setInterval(() => setIndex((i) => (i + 1) % roles.length), 2400);
    return () => clearInterval(interval);
  }, [roles.length]);

  if (roles.length === 0) return null;

  return (
    <motion.span
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9, ease: EASE, delay: step(11) }}
      className={cn(
        "relative block h-9 overflow-hidden text-2xl leading-9 font-semibold tracking-[-0.02em] text-accent-ink md:h-12 md:text-[2.5rem] md:leading-[3rem]",
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={roles[index]}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.5, ease: EASE }}
          className="block whitespace-nowrap"
        >
          {roles[index]}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

/* ------------------------------------------------------------------ */
/* Stat value: "500+" counts up to 500 and sets the "+" in orange       */
/* ------------------------------------------------------------------ */
function StatValue({ value }: { value: string }) {
  const match = /^(\d+)(.*)$/.exec(value.trim());
  if (!match) return <>{value}</>;
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        <span className="ag-count" style={{ "--to": match[1] } as CSSProperties} />
        <b className="font-[inherit] text-accent-ink">{match[2]}</b>
      </span>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Main Hero                                                            */
/* ------------------------------------------------------------------ */
export default function Hero({ site, links, stats, tickerSkills }: HeroProps) {
  // Built inside the component so the links come from props rather than a
  // module-level snapshot of the static config.
  const socials = [
    { icon: Github, href: links.github, label: "GitHub" },
    { icon: Linkedin, href: links.linkedin, label: "LinkedIn" },
    { icon: Twitter, href: links.twitter, label: "Twitter/X" },
    { icon: Facebook, href: links.facebook, label: "Facebook" },
    { icon: Mail, href: `mailto:${links.email}`, label: "Email" },
  ].filter((s) => Boolean(s.href));

  // Status line: facts split by slashes, e.g. "Available for hire / Cairo, Egypt".
  const facts = [site.status ?? "Available for work", site.location, site.statusSubtext].filter(
    (fact): fact is string => Boolean(fact)
  );

  // The name fills two lines; without a first/last split it takes one.
  const first = site.firstName ?? site.name;
  const last = site.firstName ? site.lastName : null;

  return (
    <section id="home" className="relative pt-28 md:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Two columns from lg up: the name and the pitch on the left, the
            portrait on the right spanning both. On small screens the portrait
            sits between the name and the pitch. */}
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,25rem)] lg:grid-rows-[auto_1fr] xl:gap-x-16">
          <div className="lg:col-start-1 lg:row-start-1">
            <motion.p {...rise(1)} className="ag-status eyebrow">
              <span className="ag-led" aria-hidden="true" />
              {facts.map((fact, i) => (
                <span key={fact} className="contents">
                  {i > 0 ? <i aria-hidden="true">/</i> : null}
                  {fact}
                </span>
              ))}
            </motion.p>

            <h1 className="display-xl mt-5">
              <Line i={2}>{first}</Line>
              {last ? <Line i={4}>{last}</Line> : null}
            </h1>

            <RoleRotator roles={site.roles} className="mt-5" />
          </div>

          {site.photoUrl ? (
            <div className="mx-auto w-full max-w-[25rem] self-end lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <div className="ag-arch">
                {/* The photo rises into the arch and settles from a slight zoom */}
                <motion.div
                  className="absolute inset-0"
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1.3, ease: EASE, delay: step(5) }}
                >
                  <motion.div
                    className="absolute inset-0"
                    initial={{ scale: 1.15 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.8, ease: EASE, delay: step(5) }}
                  >
                    <Image
                      src={site.photoUrl}
                      alt={`${site.name} — ${site.title}`}
                      fill
                      priority
                      sizes="400px"
                      // A gentle zoom towards the subject so the person, not the
                      // backdrop, fills the arch.
                      // TODO: fixed focal point tuned for a standing portrait;
                      // add a focal-point field to the site config if photos vary.
                      className="origin-[51%_60%] scale-[1.22] object-cover object-[50%_45%]"
                    />
                  </motion.div>
                </motion.div>
              </div>
            </div>
          ) : null}

          <div className="self-end lg:col-start-1 lg:row-start-2">
            {site.headline ? (
              <motion.p
                {...rise(12)}
                className="max-w-[35rem] text-lg leading-normal text-muted-foreground md:text-xl"
              >
                {site.headline}
              </motion.p>
            ) : null}

            <motion.div {...rise(13)} className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#contact" className="ag-btn ag-btn-primary ag-btn-lg">
                Hire me <ArrowUpRight size={18} strokeWidth={1.5} className="ag-go" />
              </a>
              <a href="#projects" className="ag-btn ag-btn-lg">
                View work
              </a>
              {site.resumeUrl ? (
                <a
                  href={site.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border-b border-input pb-1 sm:ml-2 text-[0.9375rem] font-semibold transition-colors duration-200 hover:border-accent-ink hover:text-accent-ink"
                >
                  <Download size={18} strokeWidth={1.5} /> Download CV
                </a>
              ) : null}
            </motion.div>
          </div>
        </div>

        {/* Spec strip: stats on the left, socials on the right */}
        <div className="mt-12 flex flex-col gap-8 border-t border-border pt-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          {stats.length > 0 ? (
            <dl className="ag-spec flex-1 sm:grid-cols-2 sm:gap-x-12 lg:max-w-3xl">
              {stats.slice(0, 4).map((stat, i) => (
                <motion.div key={stat.id} {...rise(14 + i)}>
                  <dt className="eyebrow">{stat.label}</dt>
                  <dd>
                    <StatValue value={stat.value} />
                  </dd>
                </motion.div>
              ))}
            </dl>
          ) : null}

          {socials.length > 0 ? (
            <motion.div {...rise(18)} className="flex items-center gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith("mailto") ? undefined : "_blank"}
                  rel={s.href.startsWith("mailto") ? undefined : "noopener noreferrer"}
                  aria-label={s.label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors duration-200 hover:border-foreground hover:text-foreground"
                >
                  <s.icon size={18} strokeWidth={1.5} />
                </a>
              ))}
            </motion.div>
          ) : null}
        </div>
      </div>

      {/* The belt closes the hero */}
      {tickerSkills.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: EASE, delay: step(19) }}
          className="mt-12"
        >
          <Ticker items={tickerSkills} />
        </motion.div>
      ) : null}
    </section>
  );
}
