"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, FileText } from "lucide-react";
import CertificateModal from "@/components/CertificateModal";
import { CountUp } from "@/components/ui/count-up";
import { Mark } from "@/components/ui/mark";
import { EASE, rise } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn, safeUrl } from "@/lib/utils";
import type {
  CategoryOption,
  CertificateItem,
  CertificateStat,
  ResolvedSectionMeta,
} from "@/lib/content";

const ALL = "All";
const pad = (n: number) => String(n).padStart(2, "0");

interface CertificatesProps {
  certificates: CertificateItem[];
  categories: CategoryOption[];
  stats: CertificateStat[];
  heading: ResolvedSectionMeta;
}

export default function Certificates({
  certificates,
  categories,
  stats,
  heading,
}: CertificatesProps) {
  const [filter, setFilter] = useState<string>(ALL);
  const [open, setOpen] = useState<CertificateItem | null>(null);
  const issuers = [...new Set(certificates.map((certificate) => certificate.issuer).filter(Boolean))];

  // The API is the source of the tab list. Guard against a stale selection so a
  // category removed in the admin cannot leave the grid permanently empty, and
  // only offer categories that actually have a certificate in them.
  const used = categories.filter((c) => certificates.some((cert) => cert.category === c.value));
  const active = used.some((c) => c.value === filter) ? filter : ALL;
  const shown = active === ALL ? certificates : certificates.filter((c) => c.category === active);

  return (
    <section id="certificates" className="wrap py-24 md:py-28">
      <SectionHeading
        index={heading.index}
        label={heading.label}
        title={heading.title}
        subtitle={heading.subtitle ?? undefined}
        meta={`Showing ${pad(shown.length)} of ${pad(certificates.length)}`}
      />

      {used.length > 1 ? (
        <div role="group" aria-label="Filter certificates by field" className="mb-12 flex flex-wrap gap-2">
          <button type="button" onClick={() => setFilter(ALL)} aria-pressed={active === ALL} className="tab">
            {ALL}
            <span>{pad(certificates.length)}</span>
          </button>
          {used.map((category) => (
            <button
              key={category.value}
              type="button"
              onClick={() => setFilter(category.value)}
              aria-pressed={active === category.value}
              className="tab"
            >
              {category.label}
              <span>{pad(certificates.filter((c) => c.category === category.value).length)}</span>
            </button>
          ))}
        </div>
      ) : null}

      <motion.div layout className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((cert) => {
            const canOpen = Boolean(cert.file);
            const picture = cert.previewImage ? (
              <Image
                src={safeUrl(cert.previewImage)}
                alt={`${cert.title} certificate`}
                width={1080}
                height={763}
                unoptimized
                sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                className="block aspect-[1080/763] w-full object-cover"
              />
            ) : (
              <span className="flex aspect-[1080/763] w-full items-center justify-center bg-wash text-muted-foreground">
                <FileText size={40} strokeWidth={1} aria-hidden="true" />
              </span>
            );

            return (
              <motion.article
                key={cert.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="group flex flex-col"
              >
                {/* The featured certificate is a taped photo; the rest are framed */}
                <div
                  className={cn(
                    "transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
                    cert.featured
                      ? "taped -rotate-[1.5deg] group-hover:rotate-0"
                      : "overflow-hidden rounded-xl border border-border group-hover:-translate-y-1",
                  )}
                >
                  {canOpen ? (
                    <button
                      type="button"
                      onClick={() => setOpen(cert)}
                      aria-haspopup="dialog"
                      aria-label={`Open the ${cert.title} certificate`}
                      className="block w-full"
                    >
                      {picture}
                    </button>
                  ) : (
                    picture
                  )}
                </div>

                <p className={cn("eyebrow mt-6", cert.featured && "text-foreground")}>{cert.badgeText}</p>

                <h3 className="mt-2 text-[1.375rem] leading-[1.3] font-semibold tracking-[-0.03em]">
                  {cert.featured ? <Mark>{cert.title}</Mark> : cert.title}
                </h3>

                <p className="mt-2 text-[0.9375rem] text-muted-foreground">
                  {cert.issuer} · {cert.issueDate}
                </p>

                <p className="mt-3 text-[0.9375rem] leading-[1.55] text-muted-foreground">{cert.description}</p>

                {cert.skills.length > 0 ? (
                  <p className="mt-3 font-mono text-[0.8125rem] leading-5">{cert.skills.join(", ")}</p>
                ) : null}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pt-4">
                  <span className="font-mono text-[0.8125rem] text-muted-foreground">ID {cert.credentialId}</span>
                  {canOpen ? (
                    <button
                      type="button"
                      onClick={() => setOpen(cert)}
                      aria-haspopup="dialog"
                      className="link-draw inline-flex items-center gap-1.5 py-2.5 text-[0.9375rem] font-medium"
                    >
                      View document <ArrowUpRight size={16} strokeWidth={1.75} />
                    </button>
                  ) : cert.credentialUrl ? (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-draw inline-flex items-center gap-1.5 py-2.5 text-[0.9375rem] font-medium"
                    >
                      Verify <ArrowUpRight size={16} strokeWidth={1.75} />
                    </a>
                  ) : null}
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {stats.length > 0 ? (
        <dl className="mt-20 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div key={stat.id} {...rise(0.06 * i)} className="border-t border-foreground pt-3.5">
              <dd className="text-[clamp(2.25rem,3.6vw,3.25rem)] leading-none font-semibold tracking-[-0.055em]">
                <CountUp value={stat.value} />
              </dd>
              <dt className="eyebrow mt-2 text-foreground">{stat.label}</dt>
              {stat.desc ? <dd className="mt-0.5 text-sm text-muted-foreground">{stat.desc}</dd> : null}
            </motion.div>
          ))}
        </dl>
      ) : null}

      {/* Read off the certificates above, so the line can never name an
          issuer that has no certificate here. */}
      {issuers.length > 0 ? (
        <p className="mt-10 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-[0.8125rem]">
          <span className="eyebrow">Issued by</span>
          {issuers.map((name, i) => (
            <span key={name} className="contents">
              {i > 0 ? <span aria-hidden="true" className="text-input">/</span> : null}
              <span>{name}</span>
            </span>
          ))}
        </p>
      ) : null}

      <AnimatePresence>
        {open ? <CertificateModal key={open.id} certificate={open} onClose={() => setOpen(null)} /> : null}
      </AnimatePresence>
    </section>
  );
}
