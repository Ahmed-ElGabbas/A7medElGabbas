"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Copy, Download, Facebook, Github, Linkedin, Twitter } from "lucide-react";
import { CountUp } from "@/components/ui/count-up";
import { Mark } from "@/components/ui/mark";
import { MarkedText } from "@/components/ui/marked-text";
import { EASE } from "@/components/ui/motion";
import { PenCircle } from "@/components/ui/pen";
import { SiteImage } from "@/components/ui/site-image";
import { Ticker } from "@/components/ui/ticker";
import { IMAGES } from "@/config/images";
import type { SiteConfig, SocialLinks, Stat, TickerSkill } from "@/lib/content";
import type { UiText } from "@/lib/ui-text";

interface HeroProps {
  site: SiteConfig;
  links: SocialLinks;
  stats: Stat[];
  tickerSkills: TickerSkill[];
  text: UiText;
}

/** The hero arrives in order, 90ms a step. Everything plays once. */
const step = (i: number) => 0.15 + i * 0.09;

const rise = (i: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, ease: EASE, delay: step(i) },
});

/* ------------------------------------------------------------------ */
/* Role rotator: each role rolls up and is struck with the marker      */
/* ------------------------------------------------------------------ */
function RoleRotator({ roles }: { roles: string[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    // With zero or one role there is nothing to rotate (and a modulo by zero
    // would set the index to NaN).
    if (roles.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % roles.length), 2600);
    return () => window.clearInterval(id);
  }, [roles.length]);

  if (roles.length === 0) return null;
  const role = roles[Math.min(index, roles.length - 1)];

  return (
    <p
      // The rotating copy is decoration for sighted visitors; the full list is
      // read out once instead of being announced every 2.6 seconds.
      aria-label={roles.join(", ")}
      className="relative h-[1.25em] overflow-hidden text-[clamp(1.625rem,2.7vw,2.5rem)] leading-[1.25] font-semibold tracking-[-0.04em]"
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={role}
          aria-hidden="true"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.5, ease: EASE }}
          className="absolute left-0 top-0 whitespace-nowrap"
        >
          <Mark delay={0.15}>{role}</Mark>
        </motion.span>
      </AnimatePresence>
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Copy email                                                          */
/* ------------------------------------------------------------------ */
function CopyEmail({ email, text }: { email: string; text: UiText }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2200);
  };

  return (
    <button type="button" onClick={copy} className="btn">
      {state === "copied" ? <Check size={18} strokeWidth={1.75} /> : <Copy size={18} strokeWidth={1.75} />}
      <span aria-live="polite">
        {state === "copied" ? text["hero.copied"] : state === "failed" ? "Could not copy" : text["hero.copyEmail"]}
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
export default function Hero({ site, links, stats, tickerSkills, text }: HeroProps) {
  // Built inside the component so the links come from props rather than a
  // module-level snapshot of the static config.
  const socials = [
    { icon: Github, href: links.github, label: "GitHub" },
    { icon: Linkedin, href: links.linkedin, label: "LinkedIn" },
    { icon: Twitter, href: links.twitter, label: "X" },
    { icon: Facebook, href: links.facebook, label: "Facebook" },
  ].filter((s) => Boolean(s.href));

  // Status line: facts split by slashes, e.g. "Available for hire / Cairo, Egypt".
  const facts = [site.status, site.location, site.statusSubtext].filter(
    (fact): fact is string => Boolean(fact),
  );

  // The last word of the name takes the marker. Without a first/last split the
  // name is split on its last space.
  const cut = site.name.lastIndexOf(" ");
  const first = site.firstName ?? (cut > 0 ? site.name.slice(0, cut) : "");
  const last = site.firstName ? (site.lastName ?? "") : cut > 0 ? site.name.slice(cut + 1) : site.name;

  const shownStats = stats.slice(0, 4);

  return (
    <section id="home" className="relative pt-24 md:pt-28">
      <div className="wrap pb-20 md:pb-24">
        <h1 className="display-name overflow-hidden pb-[0.06em]">
          <motion.span
            className="block"
            initial={{ y: "105%" }}
            animate={{ y: 0 }}
            transition={{ duration: 1.1, ease: EASE, delay: 0.1 }}
          >
            {first ? `${first} ` : null}
            {last ? <Mark delay={0.9}>{last}</Mark> : null}
          </motion.span>
        </h1>

        <div className="mt-10 flex flex-wrap gap-x-16 gap-y-12 md:mt-12">
          <div className="flex min-w-0 flex-[3_1_30rem] flex-col justify-between gap-12">
            <div className="flex flex-col items-start gap-5">
              {facts.length > 0 ? (
                <motion.p {...rise(2)} className="eyebrow flex flex-wrap items-center gap-x-2.5 gap-y-1 text-foreground">
                  <span className="dot" aria-hidden="true" />
                  {facts.map((fact, i) => (
                    <span key={fact} className="contents">
                      {i > 0 ? <span aria-hidden="true" className="text-input">/</span> : null}
                      {fact}
                    </span>
                  ))}
                </motion.p>
              ) : null}

              <motion.div {...rise(3)} className="w-full">
                <RoleRotator roles={site.roles} />
              </motion.div>

              {site.headline ? (
                <motion.p
                  {...rise(4)}
                  className="max-w-[38rem] text-lg leading-[1.5] text-muted-foreground md:text-xl"
                >
                  <MarkedText text={site.headline} />
                </motion.p>
              ) : null}

              <motion.div {...rise(5)} className="mt-2 flex flex-wrap items-center gap-3">
                <a href="#contact" className="btn btn-primary">
                  {text["hero.cta"]} <ArrowRight size={18} strokeWidth={1.75} className="go" />
                </a>
                {links.email ? <CopyEmail email={links.email} text={text} /> : null}
                {site.resumeUrl ? (
                  <a
                    href={site.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-draw ml-1 inline-flex items-center gap-2 py-3 font-medium"
                  >
                    <Download size={18} strokeWidth={1.75} /> {text["hero.resume"]}
                  </a>
                ) : null}
              </motion.div>

              {socials.length > 0 ? (
                <motion.div {...rise(6)} className="-ml-2.5 flex items-center gap-1">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 hover:bg-accent hover:text-foreground"
                    >
                      <s.icon size={20} strokeWidth={1.5} />
                    </a>
                  ))}
                </motion.div>
              ) : null}
            </div>

            {shownStats.length > 0 ? (
              <dl className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
                {shownStats.map((stat, i) => {
                  const lastStat = i === shownStats.length - 1;
                  return (
                    <motion.div
                      key={stat.id}
                      {...rise(7 + i)}
                      className="flex flex-col-reverse gap-1.5 border-t border-foreground pt-3.5"
                    >
                      <dt className={lastStat ? "eyebrow text-foreground" : "eyebrow"}>{stat.label}</dt>
                      <dd className="text-[clamp(2.5rem,4.4vw,4rem)] leading-none font-semibold tracking-[-0.055em]">
                        {/* The hand-drawn loop goes on the last stat: put the
                            number you most want noticed last in the admin. */}
                        {lastStat ? (
                          <PenCircle>
                            <CountUp value={stat.value} />
                          </PenCircle>
                        ) : (
                          <CountUp value={stat.value} />
                        )}
                      </dd>
                    </motion.div>
                  );
                })}
              </dl>
            ) : null}
          </div>

          {site.photoUrl ? (
            <figure className="relative mx-auto mb-5 mr-5 w-full max-w-[27.5rem] flex-[2_1_18rem] self-start sm:mx-0 sm:ml-auto">
              {/* The yellow block slides out from behind the photo */}
              <motion.div
                aria-hidden="true"
                className="absolute inset-0 rounded-xl bg-marker"
                initial={{ x: 0, y: 0, opacity: 0 }}
                animate={{ x: 20, y: 20, opacity: 1 }}
                transition={{ duration: 0.9, ease: EASE, delay: step(6) }}
              />
              {/* The portrait is shown whole (2:3) and wipes up into place */}
              <motion.div
                className="relative aspect-[2/3] overflow-hidden rounded-xl bg-wash"
                initial={{ clipPath: "inset(100% 0 0 0)" }}
                animate={{ clipPath: "inset(0% 0 0 0)" }}
                transition={{ duration: 1.2, ease: EASE, delay: step(2) }}
              >
                <motion.div
                  className="absolute inset-0"
                  initial={{ scale: 1.12 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.8, ease: EASE, delay: step(2) }}
                >
                  <SiteImage
                    src={site.photoUrl}
                    fallback={IMAGES.photo.fallback}
                    alt={site.name}
                    fill
                    priority
                    sizes="(min-width: 640px) 440px, 100vw"
                    className="object-cover"
                  />
                </motion.div>
              </motion.div>
            </figure>
          ) : null}
        </div>
      </div>

      {/* The belt closes the hero */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, ease: EASE, delay: step(10) }}
      >
        <Ticker items={tickerSkills} />
      </motion.div>
    </section>
  );
}
