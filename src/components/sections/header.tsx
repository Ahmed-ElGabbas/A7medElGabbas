"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowRight, FileText, Github, Linkedin, Mail, Menu, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useScrollspy } from "@/hooks/use-scrollspy";
import { BackToTop } from "@/components/ui/back-to-top";
import { CommandPalette, type PaletteProject } from "@/components/ui/command-palette";
import { SiteImage } from "@/components/ui/site-image";
import { scrollToTarget } from "@/components/ui/smooth-scroll";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { EASE } from "@/components/ui/motion";
import { IMAGES } from "@/config/images";
import { cn } from "@/lib/utils";
import type { SocialLinks } from "@/lib/content";
import type { UiText } from "@/lib/ui-text";

export interface NavLink {
  label: string;
  href: string;
}

interface HeaderProps {
  navItems: NavLink[];
  links: SocialLinks;
  siteName: string;
  iconUrl: string;
  /** IANA zone for the clock, already checked by loadSite. */
  timeZone: string;
  text: UiText;
  projects: PaletteProject[];
  /** False on pages other than the home page: links then lead back to it. */
  home?: boolean;
  /** True on /resume: the Resume button is marked instead of a section. */
  resume?: boolean;
}

/** Local time in the site's zone. Rendered after mount, so it never mismatches the server HTML. */
function useLocalTime(timeZone: string) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const read = () => {
      try {
        setTime(
          new Date().toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone,
          }),
        );
      } catch {
        setTime("");
      }
    };
    read();
    const id = window.setInterval(read, 30_000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return time;
}

export default function Header({
  navItems,
  links,
  siteName,
  iconUrl,
  timeZone,
  text,
  projects,
  home = true,
  resume = false,
}: HeaderProps) {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  const ids = navItems.map((item) => item.href.replace("#", ""));
  const spied = useScrollspy(ids, 160);
  // Away from the home page there is nothing to spy on. On a project page that
  // link stays marked; on /resume none is, the Resume button is.
  const activeId = home ? spied : resume ? null : "projects";
  const time = useLocalTime(timeZone);
  // The clock is labelled with the city of its own zone ("Africa/Cairo" → "Cairo").
  const city = timeZone.split("/").pop()?.replace(/_/g, " ");

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The open menu covers the page: lock the scroll behind it and let Escape close it.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    if (home) scrollToTarget(href);
    else router.push(`/${href}`);
  };

  const socials = [
    { icon: Github, href: links.github, label: "GitHub" },
    { icon: Linkedin, href: links.linkedin, label: "LinkedIn" },
    { icon: Mail, href: links.email ? `mailto:${links.email}` : "", label: "Email" },
  ].filter((s) => Boolean(s.href));

  return (
    <>
      {/* How far down the page you are, drawn with the marker */}
      <motion.div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-marker"
        style={{ scaleX: progress }}
      />

      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300",
          scrolled || open ? "border-border bg-background" : "border-transparent bg-transparent",
        )}
      >
        <div
          className={cn(
            "wrap flex items-center justify-between gap-4 transition-[height] duration-300",
            scrolled ? "h-14" : "h-[4.5rem]",
          )}
        >
          <a
            href={home ? "#home" : "/"}
            onClick={(event) => {
              event.preventDefault();
              go("#home");
            }}
            className="group -ml-2 flex items-center gap-1"
          >
            <SiteImage
              src={iconUrl}
              fallback={IMAGES.icon.fallback}
              alt=""
              width={44}
              height={44}
              className="size-11 object-cover invert transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:-rotate-6 dark:invert-0"
            />
            <span className="text-base font-semibold tracking-tight">{siteName}</span>
          </a>

          {/* Desktop nav: the marker slides to the section you are reading */}
          <nav aria-label="Sections" className="hidden items-center lg:flex">
            {navItems.map((item) => {
              const active = activeId === item.href.replace("#", "");
              return (
                <a
                  key={item.href}
                  href={home ? item.href : `/${item.href}`}
                  aria-current={active ? "true" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    go(item.href);
                  }}
                  className={cn(
                    "relative px-3 py-2.5 text-[0.9375rem] font-medium transition-colors duration-200",
                    active ? "text-marker-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="nav-marker"
                      className="absolute inset-x-1 inset-y-1.5 rounded-sm bg-marker"
                      transition={{ duration: 0.45, ease: EASE }}
                    />
                  ) : null}
                  <span className="relative">{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            {time ? (
              <span className="eyebrow mr-2 hidden xl:inline">
                {city ? `${city} ` : ""}
                {time}
              </span>
            ) : null}

            <CommandPalette
              sections={navItems}
              projects={projects}
              links={links}
              onSection={go}
            />

            <ThemeToggle />

            <Link
              href="/resume"
              aria-current={resume ? "page" : undefined}
              className="btn btn-nav ml-1.5 hidden sm:inline-flex"
            >
              <FileText size={15} strokeWidth={1.75} aria-hidden="true" />
              {text["nav.resume"]}
            </Link>

            <a
              href={home ? "#contact" : "/#contact"}
              onClick={(event) => {
                event.preventDefault();
                go("#contact");
              }}
              className="btn btn-primary btn-talk hidden sm:inline-flex"
            >
              {text["nav.cta"]}
              <span className="disc" aria-hidden>
                <ArrowRight size={14} strokeWidth={2} />
                <ArrowRight size={14} strokeWidth={2} />
              </span>
            </a>

            <button
              ref={menuButton}
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="flex size-11 items-center justify-center rounded-full transition-colors duration-200 hover:bg-accent lg:hidden"
            >
              {open ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile menu: wipes down from under the bar, links rise in one by one */}
      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: EASE }}
            data-lenis-prevent
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-background pt-24 lg:hidden"
          >
            <nav aria-label="Sections" className="wrap flex flex-1 flex-col">
              {navItems.map((item, i) => {
                const active = activeId === item.href.replace("#", "");
                return (
                  <motion.a
                    key={item.href}
                    href={home ? item.href : `/${item.href}`}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.12 + i * 0.05 }}
                    onClick={(event) => {
                      event.preventDefault();
                      go(item.href);
                    }}
                    className="flex items-baseline gap-4 border-b border-border py-4"
                  >
                    <span className="eyebrow w-6">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-4xl font-semibold tracking-[-0.045em]">
                      <span className={active ? "mark" : undefined}>{item.label}</span>
                    </span>
                  </motion.a>
                );
              })}
            </nav>

            <div className="wrap flex items-center justify-between gap-4 py-6">
              <div className="flex items-center gap-1">
                {socials.map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("mailto") ? undefined : "_blank"}
                    rel={href.startsWith("mailto") ? undefined : "noopener noreferrer"}
                    aria-label={label}
                    className="flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <Icon size={20} strokeWidth={1.5} />
                  </a>
                ))}
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                <Link
                  href="/resume"
                  onClick={() => setOpen(false)}
                  aria-current={resume ? "page" : undefined}
                  className="btn btn-sm btn-nav-menu"
                >
                  <FileText size={16} strokeWidth={1.75} aria-hidden="true" /> {text["nav.resume"]}
                </Link>
                <button type="button" onClick={() => go("#contact")} className="btn btn-primary btn-sm">
                  {text["nav.cta"]} <ArrowRight size={16} strokeWidth={1.75} className="go" />
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <BackToTop variant="float" />
    </>
  );
}
