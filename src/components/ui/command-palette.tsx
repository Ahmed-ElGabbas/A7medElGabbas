"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  Copy,
  CornerDownLeft,
  Download,
  FolderOpen,
  Github,
  Hash,
  Linkedin,
  Mail,
  Search,
  SunMoon,
} from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import type { SocialLinks } from "@/lib/content";

export interface PaletteProject {
  title: string;
  slug: string;
  category: string;
}

interface CommandPaletteProps {
  sections: Array<{ label: string; href: string }>;
  projects: PaletteProject[];
  links: SocialLinks;
  resumeUrl: string | null;
  /** The header's own way of going to a section (it differs off the home page). */
  onSection: (href: string) => void;
}

/**
 * Ctrl+K (⌘K on a Mac): jump to a section, open a project, or run a small
 * action, all from the keyboard. cmdk does the filtering and arrow keys; the
 * window is a native <dialog>, which brings the focus trap, Escape and the
 * backdrop with it.
 */
export function CommandPalette({ sections, projects, links, resumeUrl, onSection }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const { toggle } = useTheme();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) {
      node.showModal();
      // showModal focuses the dialog itself; typing should go to the search box.
      node.querySelector("input")?.focus();
    }
    if (!open && node.open) node.close();
  }, [open]);

  /** Close first, then act, so focus is back on the page before it scrolls. */
  const run = (action: () => void) => () => {
    setOpen(false);
    action();
  };

  const external = (href: string) => () => window.open(href, "_blank", "noopener,noreferrer");

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search the site"
        title="Search (Ctrl K)"
        className="hidden size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-200 hover:bg-accent sm:flex"
      >
        <Search size={18} strokeWidth={1.75} />
      </button>

      <dialog
        ref={dialog}
        aria-label="Search the site"
        className="palette"
        data-lenis-prevent
        onClose={() => setOpen(false)}
        // A click on the dialog element itself is a click on the backdrop.
        onClick={(event) => {
          if (event.target === dialog.current) setOpen(false);
        }}
      >
        {open ? (
          <Command label="Search the site" loop>
            <div className="palette-search">
              <Search size={18} strokeWidth={1.75} aria-hidden />
              <Command.Input placeholder="Jump to a section, a project or an action…" />
              <kbd>Esc</kbd>
            </div>

            <Command.List>
              <Command.Empty>Nothing matches that.</Command.Empty>

              <Command.Group heading="Sections">
                {sections.map((section) => (
                  <Command.Item
                    key={section.href}
                    value={`section ${section.label}`}
                    onSelect={run(() => onSection(section.href))}
                  >
                    <Hash size={16} strokeWidth={1.75} aria-hidden />
                    {section.label}
                    <CornerDownLeft size={14} strokeWidth={1.75} className="enter" aria-hidden />
                  </Command.Item>
                ))}
              </Command.Group>

              {projects.length > 0 ? (
                <Command.Group heading="Projects">
                  {projects.map((project) => (
                    <Command.Item
                      key={project.slug}
                      value={`project ${project.title} ${project.category}`}
                      onSelect={run(() => router.push(`/projects/${project.slug}`))}
                    >
                      <FolderOpen size={16} strokeWidth={1.75} aria-hidden />
                      {project.title}
                      <span className="hint">{project.category}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              ) : null}

              <Command.Group heading="Actions">
                {links.email ? (
                  <Command.Item
                    value="copy email address"
                    onSelect={run(() => void navigator.clipboard?.writeText(links.email))}
                  >
                    <Copy size={16} strokeWidth={1.75} aria-hidden />
                    Copy email address
                    <span className="hint">{links.email}</span>
                  </Command.Item>
                ) : null}
                {links.email ? (
                  <Command.Item
                    value="write an email"
                    onSelect={run(() => window.location.assign(`mailto:${links.email}`))}
                  >
                    <Mail size={16} strokeWidth={1.75} aria-hidden />
                    Write an email
                  </Command.Item>
                ) : null}
                <Command.Item value="switch theme light dark" onSelect={run(() => toggle())}>
                  <SunMoon size={16} strokeWidth={1.75} aria-hidden />
                  Switch theme
                </Command.Item>
                {resumeUrl ? (
                  <Command.Item value="download cv resume" onSelect={run(external(resumeUrl))}>
                    <Download size={16} strokeWidth={1.75} aria-hidden />
                    Download CV
                  </Command.Item>
                ) : null}
                {links.github ? (
                  <Command.Item value="open github" onSelect={run(external(links.github))}>
                    <Github size={16} strokeWidth={1.75} aria-hidden />
                    Open GitHub
                  </Command.Item>
                ) : null}
                {links.linkedin ? (
                  <Command.Item value="open linkedin" onSelect={run(external(links.linkedin))}>
                    <Linkedin size={16} strokeWidth={1.75} aria-hidden />
                    Open LinkedIn
                  </Command.Item>
                ) : null}
              </Command.Group>
            </Command.List>
          </Command>
        ) : null}
      </dialog>
    </>
  );
}
