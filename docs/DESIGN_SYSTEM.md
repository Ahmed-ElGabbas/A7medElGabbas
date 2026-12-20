# Marker Signature — the portfolio design system

Paper white, ink and one yellow highlighter, at poster scale. One sans for everything that is set, mono for what is filed, and a pen for the few things worth pointing at. Light is the default theme; dark is one click away.

This file is the reference for the site's look. Every value below lives in code, so when you change one, change it in the file named beside it and update this document in the same commit. The visual source is the "Marker Signature" artboards on the design canvas (two system sheets and the home page).

## Contents

1. [Quick changes](#1-quick-changes)
2. [Principles](#2-principles)
3. [Colour](#3-colour)
4. [Type](#4-type)
5. [Space, shape and depth](#5-space-shape-and-depth)
6. [Components](#6-components)
7. [Motion](#7-motion)
8. [What the admin controls](#8-what-the-admin-controls)
9. [Admin panel](#9-admin-panel)
10. [SEO and the share image](#10-seo-and-the-share-image)
11. [Accessibility](#11-accessibility)

---

## 1. Quick changes

| I want to… | Edit | What to change |
| --- | --- | --- |
| Change the yellow | `src/app/globals.css` | `--marker` in `:root` and `.dark`, the `.sun` block, `dot-pulse`, and `MARKER` in `src/app/opengraph-image.tsx`. |
| Change ground or text colours | `src/app/globals.css` | `--background`, `--foreground`, `--card`, `--muted-foreground`, `--border`, `--input` in `:root` (light) and `.dark`. |
| Change a font | `src/app/layout.tsx` | The `next/font/google` imports. Keep the variable names `--font-geist`, `--font-geist-mono`, `--font-caveat`. |
| Change heading sizes | `src/app/globals.css` | `.display-name` (hero name) and `.display` (section headings). |
| Change button look | `src/app/globals.css` | The `.btn` block (`.adm-btn` for the admin). |
| Change the hero layout | `src/components/sections/hero.tsx` | |
| Change the navbar | `src/components/sections/header.tsx` | |
| Change the default theme | Admin: Site config, Identity | "Starting theme". A visitor's own choice still wins. |
| Change the clock's timezone | Admin: Site config, Identity | "Clock time zone". The clock is labelled with that zone's city. |
| Reword a button or a form placeholder | Admin: Site config, Labels | The list of labels and their defaults is `src/lib/ui-text.ts`. |
| Add a label the admin can reword | `src/lib/ui-text.ts` | Add a row to `FIELDS`, then read it as `text["your.key"]` in the component. No backend change. |
| Change section order | Admin: Navigation | The page follows the order of the navigation links. |
| Change headings, notes, stats, roles | Admin, or `src/data/portfolio.ts` (the fallback data) | Content is not part of the design system. |

After any change, run:

```bash
npm run typecheck && npm run lint && npm run build
```

---

## 2. Principles

1. **One marker.** Yellow marks what matters: the name, featured work, the active nav link. It is always a fill behind dark text, never text or a thin line.
2. **Type is the layout.** Big headings and hairlines divide the page. No cards, no boxes around sections, no shadows.
3. **The pen points, it never decorates.** A handwritten note sits next to a fact (it is the section's subtitle). One per section.
4. **Yellow is the same in both themes.** The marker and the contact section never change; text on them is always dark.
5. **It arrives once.** Entrances play one time. Only the belt, the role line and the status dots keep moving.
6. **The portrait is whole.** Shown at 2:3, natural colour, on a yellow block. Never cropped to a circle.

---

## 3. Colour

CSS variables in `src/app/globals.css` (`:root` is light, `.dark` is dark), exposed to Tailwind in the `@theme inline` block, so `bg-background`, `text-muted-foreground`, `bg-marker` and so on all work.

| Role | Variable | Tailwind | Light | Dark |
| --- | --- | --- | --- | --- |
| Page ground | `--background` | `bg-background` | `#fcfcfa` | `#131313` |
| Text, section rules, pen marks | `--foreground` | `text-foreground` | `#171717` | `#ededea` |
| Secondary text, mono labels | `--muted-foreground` | `text-muted-foreground` | `#6b6b68` | `#a1a19c` |
| Long body copy | `--soft` | `text-soft` | `#3a3a38` | `#c9c9c4` |
| Hairlines | `--border` | `border-border` | `#e4e4e0` | `#2a2a28` |
| Borders you must see to use a control | `--input` | `border-input` | `#8e8e8a` | `#77776f` |
| **The marker** | `--marker` | `bg-marker` | `#ffe45c` | `#ffe45c` |
| Text on the marker | `--marker-foreground` | `text-marker-foreground` | `#171717` | `#131313` |
| Picture tiles, quiet fills | `--wash`, `--muted`, `--secondary` | `bg-wash` | `#f3f3ef` | `#1e1e1d` |
| Tinted panel (education, spotlight) | `--tint` | `bg-tint` | `#fff6c2` | `#2b2710` |
| Admin surfaces, inputs | `--card` | `bg-card` | `#ffffff` | `#1a1a19` |
| Ink button fill | `--primary` | `bg-primary` | `#171717` | `#ededea` |
| Quiet hover fill | `--accent` | `bg-accent` | `#f3f3ef` | `#242423` |
| Errors | `--destructive` | `text-destructive` | `#b3123a` | `#ff8fa3` |
| The dot beside "Live" on a project | `--live` | `bg-live` | `#15803d` | `#4ade80` |

Rules:

- **`primary` is ink, `accent` is a quiet hover, and neither is the marker.** The marker has its own token because yellow fails contrast as text or as a 1px line on paper. Never write `text-marker` or `border-marker` on the page ground.
- **`.sun`** makes a yellow section (the contact section, the login side panel). It overrides the tokens locally so every control inside stays dark on yellow in both themes.
- Errors are rose, never yellow. Status is never colour alone: pair it with words.
- No gradients (except the 1px marker fill technique), no glass, no glow.

---

## 4. Type

Loaded in `src/app/layout.tsx` with `next/font/google`.

| Role | Family | Class | Size / line | Weight | Tracking |
| --- | --- | --- | --- | --- | --- |
| Name (hero, footer) | Geist | `display-name` | clamp to 164 / 0.96 | 600 | -6.5% |
| Section heading | Geist | `display` | clamp to 96 / 1.0 | 600 | -5.5% |
| Role line, statement, quote | Geist | (utilities) | up to 40 / 1.2 | 600 | -4% |
| Card title | Geist | (utilities) | 28 / 1.2 | 600 | -3.5% |
| Body | Geist | default | 17 / 1.6 | 400 | 0 |
| Label | Geist Mono | `eyebrow` | 12 / 18 | 500 | +6%, caps |
| Pen note | Caveat | `pen` | 27 / 1.1 | 600 | 0 |

Rules:

- Sentence case everywhere; `eyebrow` uppercases with CSS.
- Never set paragraphs in mono or in the pen.
- Section titles come from the admin and can be long: `display` balances its lines, so two lines is fine.

---

## 5. Space, shape and depth

- **Page column:** `.wrap` is 1296px wide inside 24px gutters.
- **Sections** use `py-24 md:py-28` and open with an ink rule. Rows inside a section use a `border-border` hairline.
- **Radius:** 3px on the marker, 10px on buttons, fields, pictures and panels, pills for filter tabs and round icon buttons.
- **Shadows:** `shadow-xs` to `shadow-lg` are switched off. The only shadows are the taped photo (`.taped`) and floating layers (the certificate viewer).

---

## 6. Components

Classes live in the `@layer components` block of `src/app/globals.css`; React pieces in `src/components/ui/`.

| Piece | Where | Notes |
| --- | --- | --- |
| Marker (animated) | `<Mark>` in `ui/mark.tsx` | Swipes in from the left the first time it is seen. |
| Marker (static) | `.mark` | For places that must not animate (the belt, admin headings). |
| Marker chosen by the admin | `<MarkedText>` in `ui/marked-text.tsx` | Text wrapped in `==double equals==` is marked. Used for the hero headline, the About statement and the quote. |
| Pen marks | `PenCircle`, `PenArrow`, `PenStar`, `PenNote` in `ui/pen.tsx` | Decoration: all `aria-hidden` except the note's words. |
| Section heading | `SectionHeading` in `ui/section-heading.tsx` | Ink rule, `04 / LABEL`, title, and the subtitle as a pen note in its own right-hand column. |
| Buttons | `.btn`, `.btn-primary`, `.btn-sm` | One filled button per view. The `.go` arrow slides on hover. |
| Navbar call to action | `.btn-talk` | A 36px pill with the arrow on a marker disc; on hover one arrow leaves and its twin arrives. An invisible border keeps the hit area at 44px. |
| Command palette | `CommandPalette` in `ui/command-palette.tsx` (`.palette`) | Ctrl+K or the search icon. Sections, projects and a few actions. The list is cmdk; the window is a native `<dialog>`. |
| Smooth scrolling | `SmoothScroll` and `scrollToTarget()` in `ui/smooth-scroll.tsx` | Lenis, on the public pages only, off under reduced motion. Scroll from code with `scrollToTarget("#id")`, never `window.scrollTo`. Anything that scrolls by itself (dialogs, menus) needs `data-lenis-prevent`. |
| Filter tabs | `.tab` with `aria-pressed` | The pressed one is filled with the marker. Counts go in a child `<span>`. |
| Form field | `.field` | Placeholder text shows an example; the label stays visible above. |
| Status dot | `.dot` | The soft pulse next to the hero's status line. |
| Project status | `StatusBadge` in `ui/status-badge.tsx` | A marker dot with an ink outline, and the status in mono. Completed is still, In Progress has the same pulse as `.dot`, Live (`DEPLOYED`) is green. Used on the site and in the admin; the names are in `PROJECT_STATUS_LABELS`. |
| Skills belt | `Ticker` in `ui/ticker.tsx` (`.belt`) | Pauses on hover, stops under reduced motion. |
| Stat | `CountUp` in `ui/count-up.tsx` | Counts up once. |
| Theme switch | `ThemeToggle` in `ui/theme-toggle.tsx` | Icon only, 44px. The new theme is revealed as a circle growing from the button. |
| Back to top | `BackToTop` in `ui/back-to-top.tsx` | A yellow disc whose ring fills as the page is read. Large in the footer, small and floating elsewhere. |
| Taped photo | `.taped` | The featured certificate. |
| Yellow section | `.sun` | Contact section, login side panel. |
| Project cover | `ProjectCover` in `sections/projects.tsx` | On a project's own page. The screenshot if the project has an image that loads; otherwise a poster tile with the project's number that turns yellow on hover. |
| Projects in numbers | `sections/project-stats.tsx` | One row between hairlines: three counts, the first one marked, and the four technologies used in most projects. Below `lg` the chips go underneath. |
| Projects showcase | `Showcase` in `sections/projects.tsx` | From `lg` up: a pinned browser frame on the left shows the project whose block is at the middle of the screen; the other blocks are dimmed. Below `lg`: stacked blocks, each with its own frame, nothing pinned or dimmed. |
| Progress line | `.progress-line` on a range input | Click, drag or use the arrow keys to jump between projects. |
| GitHub squares | `.heat` + `data-level` 0 to 4, in `sections/contribution-heatmap.tsx` | The last 12 months, one square per day: faint glass when empty, then the marker at 30, 52 and 76% over the card, and the full marker with a soft glow. The legend uses the same classes. One column per week, so the whole year fills the card with no scrollbar. On screens wider than the section the card (`.heat-bleed`) grows past it, up to 1540px, for squares up to about 24px; below 640px squares stay at least 11px and the card scrolls, opening on the latest week. |
| Glass card | `.heat-card` with `.heat-glow` behind it | See-through card (blur 20px, saturate 160%) with a 1px translucent edge, an inset top highlight and a large soft shadow; solid `--card` where blur is unsupported. `.heat-glow` is two soft marker lights, behind the card and inside its width. Tokens only. |
| Technology chip | (utilities) in `sections/projects.tsx` | A mono pill on `bg-wash` with a hairline. |

Navbar (`sections/header.tsx`): transparent at the top of the page, solid with a hairline once scrolled, and slightly shorter. The marker slides to the link of the section being read. A 3px marker line across the top shows reading progress. Below `lg` the links move into a full-screen menu that wipes down.

Project pages (`app/projects/[slug]/page.tsx`, `sections/project-detail.tsx`): one page per project, at `/projects/` plus the title in lower case with dashes. Title, summary, type, stack and links come from the project; the optional write-up and extra screenshots are their own admin fields. Away from the home page the navbar's links lead back to it.

Footer (`sections/footer.tsx`): two rows only. The name as a wordmark with the back-to-top ring beside it, then one line with the copyright and links.

---

## 7. Motion

One curve for entrances: `cubic-bezier(0.2, 0.8, 0.2, 1)` (`EASE` in `ui/motion.ts`, `--ease-marker` in CSS). Framer Motion does the work; `MotionProvider` makes all of it honour reduced motion.

| What | Movement | Timing |
| --- | --- | --- |
| Marker | Swipes in, left to right | 0.9s, once |
| Name, section titles | Rise from behind a mask | 1.0 to 1.1s, once |
| Hero blocks | Rise 24px and fade in | 0.9s, 90ms apart |
| Portrait | Wipes up; the yellow block slides out from behind it | 1.2s |
| Role line | Rolls to the next role, re-marked | 0.5s, every 2.6s |
| Stats | Count up from zero | 1.2s, once |
| Pen marks | Wipe in after the text | 0.8s, 0.6s delay |
| Certificate cards | Rise in, reflow when the filter changes | 0.5s |
| Pinned project picture | Cross-fades while the new one settles from 104% to 100%; the line under it grows | 0.7s, line 0.5s, `ease-out` |
| Project blocks | Dim to 28% away from the middle of the screen; pointing at one or focusing it brings it back | 0.5s |
| GitHub squares | Fade in week by week | 0.4s, 12ms apart, once |
| Nav marker | Slides to the active link | 0.45s |
| Theme switch | Circle grows from the button (View Transitions) | 0.55s |
| Status dot, In Progress badge | Soft pulse | 2.2s, loops |
| Skills belt | Drifts left | 44s, loops |

With reduced motion on: CSS animation and transitions are off, the belt stops, the role stays on the first one, stats show their final numbers, and smooth scrolling is not started. Checked in a browser with the setting forced on: every heading, marker and number ends in its final state.

---

## 8. What the admin controls

Everything a visitor reads comes from the admin (with `src/data/portfolio.ts` as the fallback when the API is down). The design reads these fields:

| On the page | Admin section | Field |
| --- | --- | --- |
| Name in the hero and footer, marker on the last name | Site config | First name, last name |
| Rotating line under the name | Site config | Roles |
| Hero paragraph | Site config | Headline (`==marks==` allowed) |
| Status line | Site config | Status, location, status subtext |
| Portrait, CV button | Site config | Photo, resume |
| Hero numbers; the last one gets the pen loop | Hero & stats | First four stats, in order |
| Skills belt | Skills | Ticker |
| **Order of the sections on the page** | Navigation | Order of the links |
| Each section's label, title and handwritten note | Navigation, Section headings | Index, label, title, subtitle |
| About statement, story, list, facts, tinted panel | About | Narrative title (`==marks==`), paragraphs, highlights, quick facts, academic focus |
| Skill domains and the "In practice" panel | Skills | Categories, skills, spotlights |
| Large quote | Skills | Quote (`==marks==`) |
| Roles with big years, education panel, "Next" | Experience | Roles, education, future goals |
| Projects: picture, highlight, description, chips, buttons, badge, marker on the title | Projects | Image, highlight, description, technologies, demo URL, GitHub URL, status, featured. A button without its link is hidden. The numbers and the total are counted from the list, and so is the strip above it (kinds of work are the different categories). |
| Each project's own page | Projects | Write-up (`## ` headings, `==marks==`), more screenshots |
| Project covers and gallery images | Projects | Image URL, more screenshots. The six seeded ones are concept mockups in `public/assets/projects/`, each labelled "MOCKUP"; they are drawn by `scripts/project-mockups.py` and meant to be replaced by real screenshots. |
| Certificates and the numbers strip | Certificates | Certificates, stats |
| "Issued by" line | Certificates | Read off the certificates' issuers; nothing to edit |
| Theme a first-time visitor sees | Site config | Starting theme |
| Navbar clock | Site config | Clock time zone |
| Button labels, form labels and placeholders | Site config, Labels | One box per label; empty means the default |
| Page title, description, keywords, share image, structured data | Site config, Hero & stats, Skills | See section 10 |

Not in the admin: the contact form's validation messages and a few fixed words ("Live", "Completed", "In progress", "All projects", "Next project", and "Live demo" and "Source code" on a project's own page). They are in the components.

---

## 9. Admin panel

- **Shell** (`src/app/admin/(protected)/admin-shell.tsx`): a rail on every admin page (a drawer below `lg`), a top bar with search, "View site", backup, password and the theme switch, and the page body at up to 96rem (`.adm-page`).
- **Rail** (`dashboard/admin-sidebar.tsx`): the current page is filled with the marker; unread messages show as an ink pill. Its two lists are in `dashboard/sections.ts`.
- **Dashboard widgets** (`dashboard/widgets.tsx`): a big number, a small number or a chart panel. Each reads its own source and shows a skeleton, the data, or a note on what is missing. Never a made-up number.
- **Charts** (`dashboard/charts.tsx`, Recharts): only theme colours. The marker fills shapes and highlights the top value, always with an ink outline; lines are ink, the second one grey and dashed. Each chart has a hidden table for screen readers and stands still under reduced motion.
- **Page header:** `<h1 className="adm-title">` and a one-line description. No back link: the rail is always there.
- **Panels:** `.panel` is a flat `bg-card` surface with a hairline and 10px corners.
- **Buttons:** `.adm-btn`, `.adm-btn-primary` (40px high).
- **Fields:** `src/components/admin/field.tsx` is the one place to restyle every admin input, label, hint and error note.
- **Messages:** "Saved" is a toast (sonner, mounted once in the shell; call `notify("…")` from `field.tsx`). Errors stay on the page in an `ErrorNote` and are raised as a toast too.
- **Login** (`src/app/admin/login-form.tsx`): a yellow `.sun` panel beside the form.

---

## 10. SEO and the share image

- **Metadata** is generated in `src/app/layout.tsx` from the site config: title, description, canonical URL, keywords (name, roles and the belt skills), Open Graph profile tags and the Twitter card.
- **Project pages** set their own title, description and canonical URL, use the project's screenshot as the share image when it has one, and emit a `CreativeWork`. They are listed in the sitemap.
- **Share image** (`src/app/opengraph-image.tsx`): drawn from the same data, with the portrait on its yellow block. The portrait is read from `public/`; where the host does not ship that folder with the server it is fetched from the site's own URL instead, and the card is drawn without it if both fail. Colours are repeated there as constants because it cannot read CSS variables. Geist is fetched from Google Fonts at render time; if that fails it falls back to the Geist Regular bundled with Next.
- **Structured data:** `src/app/page.tsx` emits a schema.org `ProfilePage` with a `Person` (job title, location, education, skills, profile links).
- **`/sitemap.xml` and `/robots.txt`** use the site URL from the config. `/admin` and `/api` are disallowed and the admin is `noindex`.

---

## 11. Accessibility

- Text needs 4.5:1 against its ground; large display text and meaningful borders need 3:1. The pairs in section 3 pass in both themes. The marker is only ever a background for dark text.
- Focus is a 2px ring in the text colour on every interactive element.
- Hit targets are at least 44px on the public site (the 36px navbar pill has a 44px hit area); the admin's 40px buttons are for a desktop tool.
- Form fields always have a visible label; placeholders are examples, not labels. Errors are words next to the button and the field is marked `aria-invalid`.
- The belt, pen marks and the rotating role are decoration. The roles are read out once as a list instead of every 2.6 seconds.
