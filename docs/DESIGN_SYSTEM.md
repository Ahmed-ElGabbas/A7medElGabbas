# Ember — the portfolio design system

Graphite, bone and one hot orange. A condensed grotesk at poster size for what is declared, the same family at normal width for what is read, mono for the labels. Dark is the default theme; light is the bone edition.

This file is the reference for the site's look. Every value below lives in code, so when you change one, change it in the file named beside it and update this document in the same commit.

## Contents

1. [Quick changes](#1-quick-changes)
2. [Principles](#2-principles)
3. [Colour](#3-colour)
4. [Type](#4-type)
5. [Space, shape and depth](#5-space-shape-and-depth)
6. [Components](#6-components)
7. [Motion](#7-motion)
8. [Voice and copy](#8-voice-and-copy)
9. [Iconography, logo and imagery](#9-iconography-logo-and-imagery)
10. [Accessibility](#10-accessibility)
11. [Legacy aliases](#11-legacy-aliases)

---

## 1. Quick changes

| I want to… | Edit | What to change |
| --- | --- | --- |
| Change the orange | `src/app/globals.css` | `--primary` and `--accent` in **both** `:root` and `.dark`, plus `--accent-ink`, `--accent-soft` and `--ring`. Then re-check contrast (section 10). |
| Change the ground or text colours | `src/app/globals.css` | `--background`, `--foreground`, `--card`, `--popover`, `--muted-foreground`, `--border`, `--input` in `:root` (light) and `.dark`. |
| Change a font | `src/app/layout.tsx` | The `next/font/google` imports. Keep the CSS variable names `--font-bricolage` and `--font-jetbrains`, or update `--font-sans` / `--font-display` / `--font-mono` in `globals.css` to match. |
| Change heading sizes | `src/app/globals.css` | `.display-xl`, `.display-lg`, `.display-md`. |
| Change corner radii | `src/app/globals.css` | `--radius-*` inside `@theme inline`. |
| Change button look or hover | `src/app/globals.css` | The `.ag-btn` block. |
| Change the hero layout | `src/components/sections/hero.tsx` | The grid in the `return`. |
| Re-crop the hero portrait | `src/components/sections/hero.tsx` | The `<Image>` classes: `object-[50%_45%]` (position), `scale-[1.22]` (zoom) and `origin-[51%_60%]` (zoom centre). |
| Change entrance timing | `src/components/sections/hero.tsx`, `src/components/ui/section-heading.tsx` | `EASE`, `step()` and the `duration` values. |
| Change the belt speed | `src/components/ui/ticker.tsx` | `duration: 36`. |
| Change section titles, stats, roles | Admin dashboard, or `src/data/portfolio.ts` (the fallback data) | Content is not part of the design system. |
| Change the share image | `src/app/opengraph-image.tsx` | Inline styles; it cannot read CSS variables, so the hex values are repeated there. |

After any change, run:

```bash
npm run typecheck && npm run lint && npm run build
```

If the dev server keeps showing old styles after editing `globals.css`, stop it, delete `.next/dev` and start it again.

---

## 2. Principles

1. **One orange, always hot.** Orange is a fill: the primary button, the status LED, the active nav underline, one featured item. As text it appears on only a few things per screen: the rotating role, an index number, the "+" in a stat. If more than a handful of things are orange, remove some.
2. **Type is the image.** The name in display type is the hero. There is no illustration, glow or background pattern competing with it. The only picture is the portrait, shown whole in an arch beside the name.
3. **Poster above, spec sheet below.** Big uppercase display type declares; small uppercase mono labels file the facts ("AVAILABLE FOR HIRE / CAIRO, EGYPT"). Nothing in between shouts.
4. **Pills and hairlines.** Controls are pills, and the portrait's arch is a pill's top half. Everything else is divided by a 1px line and air: no boxes around sections, no shadows on cards, no glass.
5. **It arrives, then it holds still.** Each section plays a short entrance once, then stops. Only three things loop: the status LED, the role rotator and the belt.

---

## 3. Colour

Defined as CSS variables in `src/app/globals.css` (`:root` is light, `.dark` is dark) and exposed to Tailwind in the `@theme inline` block, so `bg-background`, `text-muted-foreground`, `border-border` and so on all work.

| Role | Variable | Tailwind | Dark | Light |
| --- | --- | --- | --- | --- |
| Page ground | `--background` | `bg-background` | `#0c0c0d` | `#f3f1ec` |
| Text | `--foreground` | `text-foreground` | `#f3f1ec` | `#0c0c0d` |
| Cards, badges | `--card` | `bg-card` | `#141415` | `#faf9f5` |
| Inputs, menus, dialogs | `--popover` | `bg-popover` | `#1c1c1e` | `#ffffff` |
| Chips, quiet fills | `--secondary`, `--muted` | `bg-secondary`, `bg-muted` | `#1c1c1e` | `#e9e6de` |
| Secondary text, labels | `--muted-foreground` | `text-muted-foreground` | `#a3a09a` | `#55534e` |
| Decorative hairline | `--border` | `border-border` | `#2b2b2e` | `#d9d6cd` |
| Border you must see to use a control | `--input` | `border-input` | `#707075` | `#7a776f` |
| **Orange, as a fill** | `--primary`, `--accent` | `bg-primary`, `bg-accent` | `#ff5a1f` | `#ff5a1f` |
| Text on the orange fill | `--primary-foreground`, `--accent-foreground` | `text-primary-foreground` | `#0c0c0d` | `#0c0c0d` |
| **Orange, as text or icon** | `--accent-ink` | `text-accent-ink`, `text-primary`, `text-accent` | `#ff5a1f` | `#b83a06` |
| Tint behind orange text | `--accent-soft` | `bg-accent-soft` | `#2a150c` | `#ffe2d4` |
| Opposite ground (button flood) | `--inverse` | `bg-inverse` | `#f3f1ec` | `#0c0c0d` |
| Text on the opposite ground | `--inverse-foreground` | `text-inverse-foreground` | `#0c0c0d` | `#f3f1ec` |
| Errors, destructive actions | `--destructive` | `text-destructive` | `#ff8fa3` | `#b3123a` |
| Focus ring | `--ring` | `ring-ring` | `#ff5a1f` | `#b83a06` |

Rules:

- **The orange fill is identical in both themes**, always with graphite text on it, never white.
- **Orange text is a different token.** `#ff5a1f` fails contrast as text on the light ground, so `text-primary`, `text-accent`, `fill-primary` and `fill-accent` are mapped to `--accent-ink` (the same orange in dark, a burnt orange in light). This is done once in `@theme inline` with `--text-color-primary` and friends, which is why `text-primary` and `bg-primary` are different colours in the light theme. Do not "fix" it.
- Never put the orange on the `inverse` ground: it does not pass contrast there.
- `border-border` is decorative. Anything a person must see to operate (inputs, outline buttons, link underlines, dotted leaders) uses `border-input`.
- Errors are rose, deliberately not orange, so an error never reads as the brand. Status is never colour alone: pair it with an icon and a sentence.
- No gold, no gradients, no translucent fills, no glow, no pure black or white.

---

## 4. Type

Fonts are loaded in `src/app/layout.tsx` with `next/font/google` and mapped to Tailwind in `globals.css`.

| Role | Family | Tailwind | Notes |
| --- | --- | --- | --- |
| Display | Bricolage Grotesque, weight 800, width 75%, uppercase | `display-xl`, `display-lg`, `display-md` | The `wdth` axis must stay in the font import (`axes: ["wdth"]`), or the condensed width is lost. |
| Titles and copy | Bricolage Grotesque, normal width | `font-sans`, `font-display` | Sentence case. |
| Labels | JetBrains Mono, 400 and 500 | `font-mono`, `eyebrow` | |

| Class | Size | Line height | Used for |
| --- | --- | --- | --- |
| `display-xl` | Fluid: `min(22vw, 11rem)`, and `min(14.5vw, 11rem)` from 1024px. 176px at desktop. | 0.84 | The name in the hero. Once per page. |
| `display-lg` | `clamp(3.5rem, 8vw, 6rem)` | 0.9 | Section titles, the hero belt. |
| `display-md` | `clamp(2.25rem, 4.5vw, 3rem)` | 0.95 | The mobile menu, large numerals. |
| `eyebrow` | 12px, 500, 0.08em tracking, uppercase | 16px | Nav, the status line, stat labels, section indexes. |

Everything else uses Tailwind's type utilities. The recurring sizes:

- **Role rotator:** 40px / 48px, 600, in `text-accent-ink` (24px / 36px on mobile).
- **Card and row titles:** 28px, 700, tracking -0.02em.
- **Lede** (hero pitch, section subtitles): `text-lg md:text-xl leading-normal text-muted-foreground`, max 35rem wide.
- **Body:** 16px, line height 1.6.
- **Button label:** 15px, 600.

Rules:

- Display type is poster type: keep it to two or three words a line. A long sentence at 96px condensed is a wall.
- `display-xl` is sized so an eight-letter word fits its column. A longer surname will need a smaller `vw` value.
- Never bold or italicise display type, and never set paragraphs in mono.

---

## 5. Space, shape and depth

- **Spacing** follows Tailwind's 4px scale. Sections use `py-24 sm:py-32`. Content is `max-w-7xl` with `px-4 sm:px-6 lg:px-8`. Leave 48–64px between a section heading and its content; cards pad at 24–32px.
- **Radius** (set in `@theme inline`):

  | Tailwind | Value | Used for |
  | --- | --- | --- |
  | `rounded-sm` | 4px | Tech tags, inline code |
  | `rounded-md`, `rounded-lg` | 8px | Inputs, textareas |
  | `rounded-xl`, `rounded-2xl` | 16px | Cards |
  | `rounded-3xl` | 28px | Dialogs, the lower corners of the portrait arch |
  | `rounded-full` | pill | Buttons, badges, the top of the portrait arch |

- **Borders** are always 1px. The only 2px lines are the focus ring and the belt's outline.
- **Shadows:** `shadow-xs`, `shadow-sm`, `shadow-md` and `shadow-lg` are switched off in `@theme inline`, so cards and buttons can never cast one. Only floating layers (`shadow-xl`, `shadow-2xl`: dialogs, the certificate viewer) have a shadow.

---

## 6. Components

The Ember classes are prefixed `ag-` and live in the `@layer components` block of `src/app/globals.css`.

### Button — `.ag-btn`

A hairline pill. On hover the opposite colour floods up from the bottom edge, the label flips, and an arrow carrying `ag-go` turns 45°.

```tsx
<a href="#contact" className="ag-btn ag-btn-primary ag-btn-lg">
  Hire me <ArrowUpRight size={18} strokeWidth={1.5} className="ag-go" />
</a>
<a href="#projects" className="ag-btn ag-btn-lg">View work</a>
```

- Variants: default (outline), `ag-btn-primary` (orange fill). Sizes: `ag-btn-sm` 40px, default 48px, `ag-btn-lg` 56px.
- One primary per view, for the action the page exists for.
- Labels are sentence case, verb first. Add `eyebrow` for the small mono header button ("Let's talk").
- The shadcn `Button` (`src/components/ui/button.tsx`) is also a pill and is used for icon buttons and across the admin.

### Status line — `.ag-status`, `.ag-led`

A blinking orange LED followed by facts split by slashes. Used once, at the top of the hero. `ag-led` alone marks "available" elsewhere.

```tsx
<p className="ag-status eyebrow">
  <span className="ag-led" aria-hidden="true" />
  Available for hire <i aria-hidden="true">/</i> Cairo, Egypt
</p>
```

### Portrait — `.ag-arch`

A 4:5 arch: a half-round top, 28px lower corners, max 400px wide. The photo covers it. The person, not the backdrop, should fill the frame: head in the upper third just under the curve, body running off the bottom edge. The crop is set on the `<Image>` in `hero.tsx` (see Quick changes). Natural colour only; no tint, border, ring or shadow, and never crop the portrait to a small pill or circle.

### Stats — `.ag-spec`, `.ag-count`

A spec list: label, dotted leader, value. No tiles.

```tsx
<dl className="ag-spec sm:grid-cols-2">
  <div>
    <dt className="eyebrow">Projects completed</dt>
    <dd>15<b className="text-accent-ink">+</b></dd>
  </div>
</dl>
```

`<span className="ag-count" style={{ "--to": 500 }} />` counts up to its number in CSS. Four rows at most.

### Section heading — `SectionHeading`

`src/components/ui/section-heading.tsx`. Renders "02 / LABEL" in the eyebrow (index in orange), the title in `display-lg` punching up from behind a mask, and an optional lede.

```tsx
<SectionHeading index="02" label="About" title="About me" subtitle="…" />
```

### Belt — `Ticker`

`src/components/ui/ticker.tsx`. A slow marquee of skills.

- `size="lg"` (default): outlined `display-lg`, every third word filled orange. Used once, closing the hero.
- `size="sm"`: mono labels split by small orange squares. Used in the Skills section.

It is decoration (`aria-hidden`): everything in it must also appear somewhere readable.

### Header

`src/components/sections/header.tsx`. Mono uppercase nav with a 1px orange underline on the active link; the bar turns into a flat card with a hairline once the page scrolls; a 2px orange progress line runs along the top edge.

### Cards, inputs, badges

The shadcn primitives in `src/components/ui/` take their look from the tokens: cards are a flat `bg-card` with a `border-border` hairline and 16px corners; inputs are 8px with a `border-input` border and an orange focus ring; badges are pills.

---

## 7. Motion

One curve everywhere: `cubic-bezier(0.16, 1, 0.3, 1)` (`EASE` in the components, `--ease-ember` in CSS).

**Entrances** play once. In the hero they are staggered at 80ms a step (`step(i)` in `hero.tsx`):

| What | Movement | Duration |
| --- | --- | --- |
| Display lines (the name, section titles) | Punch up from behind a mask, `y: 110% → 0` | 1.1s |
| Portrait | The photo rises into the arch, `y: 100% → 0`, and settles from a 1.15 zoom | 1.3s / 1.8s |
| Copy, buttons, stat rows | Fade up 20px | 0.9s |
| Stat values | Count up from zero | 1.2s |

Sections further down the page play theirs when they scroll into view (`whileInView`, `viewport: { once: true }`).

**Loops**, and only these: the status LED blinks every 1.6s, the role rotator rolls every 2.4s, the belt drifts at 36s per loop.

**Hover:** a button floods in 500ms and its arrow turns 45°. Nothing lifts, scales or glows.

Under `prefers-reduced-motion`, CSS animation and transitions are switched off and the belt stops.

One thing to remember when adding a masked reveal: observe the wrapper, not the moving element. A span that starts fully clipped never counts as "in view", so `whileInView` goes on the parent and the child animates through `variants` (see `section-heading.tsx`).

---

## 8. Voice and copy

Write the way a senior engineer talks to a client: plain, specific, first person.

- **Sentence case** for buttons and titles: "Hire me", "View work", "Download CV", "Send message", "Let's talk". Display headings and eyebrows are uppercase, but CSS does that: write them in sentence case.
- **First person, active:** "I build cross-platform mobile apps with Flutter", not "Passionate about turning complex concepts…".
- **Numbers over adjectives:** "500+ problems solved", "2+ years".
- **Status is facts split by slashes:** "Available for hire / Cairo, Egypt / Open to collaborations".
- **Indexes use one slash:** "01 / Mobile", "02 / About".
- **Errors say how to fix it:** "Enter a full email address."
- Dates use an em dash with spaces: "2024 — Present". No emoji, no exclamation marks.

---

## 9. Iconography, logo and imagery

- **Icons:** Lucide (`lucide-react`) at `strokeWidth={1.5}`. 18px in buttons, 20px in cards, 12–14px in badges. The up-right arrow is the system's verb: it trails primary actions and turns on hover. Icon-only buttons need an `aria-label`.
- **Logo:** `public/images/logo.png` is white ink on transparent. It is used as is on the dark ground and inverted on the light one (`invert dark:invert-0`). 36px in the header, beside the name. Do not recolour it orange or place it on the orange fill.
- **Photography:** natural colour. The portrait appears once, whole, in the hero arch.

---

## 10. Accessibility

- Text needs 4.5:1 against its ground; large display text, meaningful borders and icons need 3:1. Check **both themes** whenever you introduce or change a colour pairing. The pairs in section 3 all pass.
- Focus is a 2px `--ring` outline with a 3px offset on every interactive element (set once in the base layer).
- Hit targets are at least 44px tall; the 40px small button is for the header and dense admin tables only.
- Form fields always have a visible label; errors are linked with `aria-describedby`.
- The belt and the role rotator are `aria-hidden`; whatever they show must exist as readable text elsewhere.

---

## 11. Legacy aliases

The admin dashboard (`src/app/admin`) still uses class and variable names from the previous gold-and-glass theme. They are kept working by a small block at the end of the components layer in `globals.css`, re-skinned to Ember:

| Old name | Now means |
| --- | --- |
| `.gold-text`, `border-accent-gold/…` | `--accent-ink` |
| `.glass-card`, `.glass-panel`, `.glass-panel-lift` | Flat `--card` surface with a `--border` hairline, 16px corners |
| `.glass-sidebar` | Flat `--card` with a right hairline |
| `.gold-hairline` | 1px `--border` rule |
| `--color-glass-fill`, `--color-glass-fill-strong` | `--card`, `--popover` |
| `.gold-glow`, `.gold-glow-sm` | Nothing (no longer defined) |

When the admin is next redesigned, replace these with the Ember classes and delete the block.
