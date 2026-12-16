"use client";

import { motion } from "framer-motion";
import { BackToTop } from "@/components/ui/back-to-top";
import { Mark } from "@/components/ui/mark";
import { EASE, VIEWPORT } from "@/components/ui/motion";
import type { SiteConfig, SocialLinks } from "@/lib/content";
import type { UiText } from "@/lib/ui-text";

interface FooterProps {
  site: SiteConfig;
  links: SocialLinks;
  text: UiText;
}

/**
 * Two rows and nothing else: the name as a wordmark with the way back up beside
 * it, then one line of links. The header already has the section list, so it is
 * not repeated here. Everything comes from the site config.
 */
export default function Footer({ site, links, text }: FooterProps) {
  const socials = [
    { href: links.github, label: "GitHub" },
    { href: links.linkedin, label: "LinkedIn" },
    { href: links.twitter, label: "X" },
    { href: links.facebook, label: "Facebook" },
    { href: links.email ? `mailto:${links.email}` : "", label: "Email" },
  ].filter((s) => Boolean(s.href));

  // Same split as the hero: the last word of the name takes the marker.
  const cut = site.name.lastIndexOf(" ");
  const first = site.firstName ?? (cut > 0 ? site.name.slice(0, cut) : "");
  const last = site.firstName ? (site.lastName ?? "") : cut > 0 ? site.name.slice(cut + 1) : site.name;

  return (
    <footer className="wrap pt-20 pb-8 md:pt-24">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-8">
        {/* The h-level text is observed, the span inside rises from a mask */}
        <motion.p
          initial="hidden"
          whileInView="shown"
          viewport={VIEWPORT}
          className="overflow-hidden pb-[0.08em] text-[clamp(3rem,10vw,9rem)] leading-[0.96] font-semibold tracking-[-0.065em]"
        >
          <motion.span
            className="block"
            variants={{ hidden: { y: "105%" }, shown: { y: 0 } }}
            transition={{ duration: 1, ease: EASE }}
          >
            {first ? `${first} ` : null}
            {last ? <Mark delay={0.7}>{last}</Mark> : null}
          </motion.span>
        </motion.p>

        <div className="flex flex-col items-center gap-3">
          <BackToTop variant="footer" />
          <span aria-hidden="true" className="eyebrow">
            {text["footer.top"]}
          </span>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-x-10 gap-y-2 border-t border-foreground pt-5">
        <p className="eyebrow">
          © {new Date().getFullYear()} {site.name}
          {site.location ? ` / ${site.location}` : ""}
        </p>

        {socials.length > 0 ? (
          <ul className="flex flex-wrap gap-x-6 text-[0.9375rem] font-medium">
            {socials.map(({ href, label }) => (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith("mailto") ? undefined : "_blank"}
                  rel={href.startsWith("mailto") ? undefined : "noopener noreferrer"}
                  className="link-draw inline-block py-2.5"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </footer>
  );
}
