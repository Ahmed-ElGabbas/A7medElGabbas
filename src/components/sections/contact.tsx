"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Copy, Facebook, Github, Linkedin, Loader2, Twitter } from "lucide-react";
import { submitContact } from "@/lib/contact-api";
import { EASE, VIEWPORT, rise } from "@/components/ui/motion";
import { PenArrow, PenNote } from "@/components/ui/pen";
import type { ResolvedSectionMeta, SiteConfig, SocialLinks } from "@/lib/content";
import type { UiText } from "@/lib/ui-text";

interface ContactProps {
  site: SiteConfig;
  links: SocialLinks;
  heading: ResolvedSectionMeta;
  text: UiText;
}

type Status = "idle" | "submitting" | "success" | "error";

const EMPTY = { name: "", email: "", subject: "", message: "", website: "" };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact({ site, links, heading, text }: ContactProps) {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [invalid, setInvalid] = useState<"name" | "email" | "message" | null>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const set = (field: keyof typeof EMPTY) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    if (invalid === field) {
      setInvalid(null);
      setError(null);
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked: the address is on screen to select by hand */
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    // Checked here rather than with the browser's own bubbles, so the message
    // says how to fix it and looks the same everywhere.
    const problem = !form.name.trim()
      ? (["name", "Tell me your name."] as const)
      : !EMAIL.test(form.email.trim())
        ? (["email", "Enter a full email address, like you@company.com."] as const)
        : form.message.trim().length < 10
          ? (["message", "Write a few words about what you need."] as const)
          : null;

    if (problem) {
      setInvalid(problem[0]);
      setError(problem[1]);
      setStatus("error");
      document.getElementById(`contact-${problem[0]}`)?.focus();
      return;
    }

    setStatus("submitting");
    setError(null);
    setInvalid(null);

    try {
      await submitContact({
        name: form.name.trim(),
        email: form.email.trim(),
        // The API treats an empty subject as absent, so only send it when filled.
        subject: form.subject.trim() || undefined,
        message: form.message.trim(),
        website: form.website,
      });
      setStatus("success");
      setForm(EMPTY);
    } catch (caught) {
      setStatus("error");
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    }
  };

  const socials = [
    { icon: Github, href: links.github, label: "GitHub" },
    { icon: Linkedin, href: links.linkedin, label: "LinkedIn" },
    { icon: Twitter, href: links.twitter, label: "X" },
    { icon: Facebook, href: links.facebook, label: "Facebook" },
  ].filter((s) => Boolean(s.href));

  const caption = [heading.index, heading.label].filter(Boolean).join(" / ");

  return (
    <section id="contact" className="sun">
      <div className="wrap py-24 md:py-28">
        {/* The note sits over the end of the title and its arrow points back
            down at it, the same way the other section headings do. */}
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <p className="eyebrow text-foreground">{caption}</p>
          {heading.subtitle ? (
            <motion.div {...rise(0.2)} className="flex max-w-sm items-end gap-2">
              <PenArrow to="down-left" className="-mb-3 hidden shrink-0 sm:block" />
              <PenNote>{heading.subtitle}</PenNote>
            </motion.div>
          ) : null}
        </div>

        <motion.h2
          initial="hidden"
          whileInView="shown"
          viewport={VIEWPORT}
          className="mt-6 overflow-hidden pb-[0.08em] text-[clamp(3rem,9vw,8.125rem)] leading-[0.96] font-semibold tracking-[-0.065em] text-balance"
        >
          <motion.span
            className="block"
            variants={{ hidden: { y: "110%" }, shown: { y: 0 } }}
            transition={{ duration: 1, ease: EASE }}
          >
            {heading.title}
          </motion.span>
        </motion.h2>

        <div className="mt-14 flex flex-wrap gap-x-[4.5rem] gap-y-14 md:mt-16">
          {/* Direct lines */}
          <motion.div {...rise()} className="flex min-w-0 flex-[3_1_26rem] flex-col items-start">
            {links.email ? (
              <a
                href={`mailto:${links.email}`}
                className="link-draw py-1.5 text-[clamp(1.375rem,2.6vw,2.25rem)] leading-[1.3] font-semibold tracking-[-0.04em] [overflow-wrap:anywhere]"
              >
                {links.email}
              </a>
            ) : null}
            {links.phone ? (
              <a
                href={`tel:${links.phone}`}
                className="link-draw py-1.5 text-[clamp(1.375rem,2.6vw,2.25rem)] leading-[1.3] font-semibold tracking-[-0.04em]"
              >
                {links.phone}
              </a>
            ) : null}

            {links.email ? (
              <button type="button" onClick={copyEmail} className="btn mt-5">
                {copied ? <Check size={18} strokeWidth={1.75} /> : <Copy size={18} strokeWidth={1.75} />}
                <span aria-live="polite">{copied ? text["hero.copied"] : text["hero.copyEmail"]}</span>
              </button>
            ) : null}

            <p className="eyebrow mt-8 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-foreground">
              {[site.status, site.location, site.statusSubtext].filter(Boolean).join(" / ")}
            </p>

            {socials.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-x-6 font-medium">
                {socials.map(({ href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-draw py-2.5"
                  >
                    {label}
                  </a>
                ))}
              </div>
            ) : null}
          </motion.div>

          {/* The form */}
          <motion.div {...rise(0.1)} className="min-w-0 flex-[2_1_22rem]">
            <AnimatePresence mode="wait" initial={false}>
              {status === "success" ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  role="status"
                  className="flex flex-col items-start gap-4 border-t border-foreground pt-6"
                >
                  <span className="flex size-12 items-center justify-center rounded-full bg-foreground text-marker">
                    <Check size={24} strokeWidth={2} />
                  </span>
                  <p className="text-[1.75rem] leading-tight font-semibold tracking-[-0.035em]">{text["contact.sentTitle"]}</p>
                  <p className="text-soft">{text["contact.sentBody"]}</p>
                  <button type="button" onClick={() => setStatus("idle")} className="btn btn-sm mt-2">
                    {text["contact.sendAnother"]}
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  noValidate
                  onSubmit={handleSubmit}
                  exit={{ opacity: 0 }}
                  className="relative flex flex-col gap-4"
                >
                  {/*
                    Honeypot. Positioned off-screen rather than hidden with
                    `display: none` or `type="hidden"`, because bots skip those
                    but still fill in a text input they cannot see. `aria-hidden`
                    and `tabIndex={-1}` keep it out of the accessibility tree and
                    the tab order, so a real visitor never encounters it.
                  */}
                  <div className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Leave this field empty</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={set("website")}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="contact-name" className="eyebrow text-foreground">
                        {text["contact.nameLabel"]}
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder={text["contact.namePlaceholder"]}
                        value={form.name}
                        onChange={set("name")}
                        aria-invalid={invalid === "name"}
                        aria-describedby="contact-status"
                        className="field"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="contact-email" className="eyebrow text-foreground">
                        {text["contact.emailLabel"]}
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder={text["contact.emailPlaceholder"]}
                        value={form.email}
                        onChange={set("email")}
                        aria-invalid={invalid === "email"}
                        aria-describedby="contact-status"
                        className="field"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-subject" className="eyebrow text-foreground">
                      {text["contact.subjectLabel"]} <span className="normal-case tracking-normal">(optional)</span>
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      placeholder={text["contact.subjectPlaceholder"]}
                      value={form.subject}
                      onChange={set("subject")}
                      className="field"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-message" className="eyebrow text-foreground">
                      {text["contact.messageLabel"]}
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      placeholder={text["contact.messagePlaceholder"]}
                      value={form.message}
                      onChange={set("message")}
                      aria-invalid={invalid === "message"}
                      aria-describedby="contact-status"
                      className="field"
                    />
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <button type="submit" disabled={status === "submitting"} className="btn btn-primary">
                      {status === "submitting" ? (
                        <>
                          <Loader2 size={18} className="animate-spin" /> {text["contact.sending"]}
                        </>
                      ) : (
                        <>
                          {text["contact.submit"]} <ArrowRight size={18} strokeWidth={1.75} className="go" />
                        </>
                      )}
                    </button>
                    <p id="contact-status" role="alert" className="min-h-6 font-medium text-destructive">
                      {status === "error" ? error : null}
                    </p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
