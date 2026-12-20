# Ahmed ElGabbas — Software Engineer & Mobile Developer Portfolio

[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-20232A?style=for-the-badge&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-latest-black?style=for-the-badge)](https://ui.shadcn.com/)

A modern, high-performance personal portfolio engineered for **Ahmed ElGabbas** — Full-Stack Software Engineer & Mobile Application Developer specializing in Flutter, Next.js, and Robotics Software Engineering.

---

## ✨ Features

- **Ember Design System**: Graphite, bone and one hot orange (`#FF5A1F`), poster-size condensed type and mono labels, in dark and light themes. Documented in [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).
- **Interactive Stack Browser**: Interactive skill explorer with live architecture spotlights, design pattern breakdowns, and category filtering.
- **Career & Academic Timeline**: Chronological track with glowing milestones, coursework highlights, and future engineering frontiers.
- **Curated Projects Showcase**: Category-filtered portfolio cards with hover glow effects, metrics, and direct GitHub links.
- **Dual-Mode Theme System**: Seamless client-side theme switching with persistent storage across sessions.
- **Mobile-First Responsive Layout**: Optimized across ultra-wide desktop monitors down to mobile smartphones.
- **100% Accessible & Performant**: Fast page load times powered by Next.js Turbopack, zero layout shifts, and semantic HTML5 hierarchy.

---

## 📝 How to Update Website Content

The content lives in the database and is edited in the admin panel at **`/admin`**.

The main photo and the logo are set in [`src/config/images.ts`](src/config/images.ts) or in the admin under Site config, which also takes links. A Google Drive link works when the file is shared as "Anyone with the link".

[`src/data/portfolio.ts`](src/data/portfolio.ts) holds the starting content that `npm run seed` puts into a new database:
- **Personal Details**: Name, roles, hero rotating titles, headline, photo, resume path.
- **Contact & Socials**: Email, phone, GitHub, LinkedIn, Twitter/X, Facebook URLs.
- **About Me**: Narrative paragraphs, bullet highlights, quick facts, academic focus.
- **Skills & Stack**: Skill categories, tags, architecture spotlights, scrolling ticker.
- **Experience & Education**: Timeline positions, degree, courses, future goals.
- **Projects**: Titles, descriptions, categories, tech tags, GitHub links.
- **Certificates**: Verified credentials, specialized engineering tracks, metrics plaque, accredited issuers.

---

## 🛠️ Tech Stack

| Category | Technology | Purpose |
|---|---|---|
| **Framework** | [Next.js 16 (App Router)](https://nextjs.org/) | Core full-stack React framework with Turbopack |
| **UI Library** | [React 19](https://react.dev/) | Component architecture & modern hooks |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) | Next-generation utility-first styling with `@theme inline` |
| **Components** | [shadcn/ui](https://ui.shadcn.com/) | Accessible, customizable UI primitives (Button, Card, Badge, Input, Textarea, Separator) |
| **Animations** | [Framer Motion](https://www.framer.com/motion/) & [Lenis](https://lenis.darkroom.engineering/) | Scroll-triggered animations, interactive hover states, and smooth scrolling |
| **API** | Next.js route handlers (`src/app/api`) & [Zod](https://zod.dev/) | Public content, admin editing, contact form, and input checks |
| **Database** | PostgreSQL & [Prisma](https://www.prisma.io/) | All site content, messages, and the admin account |
| **Icons** | [Lucide React](https://lucide.dev/) | Clean, consistent SVG icon set |
| **Type Safety** | [TypeScript 5](https://www.typescriptlang.org/) | Strict end-to-end type validation |

---

## 📁 Repository Structure

```
my-wedsite/
├── prisma/
│   ├── schema.prisma      # Database structure
│   ├── migrations/        # Every change made to it, applied on deploy
│   └── seed.ts            # Starting content and the first admin account
├── public/
│   ├── assets/            # Downloadable assets (e.g. CV / Resume PDF)
│   └── images/            # Static imagery & profile photography
├── src/
│   ├── app/
│   │   ├── admin/         # Admin panel
│   │   ├── api/           # API routes
│   │   ├── globals.css    # Ember design tokens & component classes (Tailwind v4)
│   │   ├── layout.tsx     # Root HTML shell, metadata, and font definitions
│   │   └── page.tsx       # Main portfolio landing page
│   ├── components/
│   │   ├── sections/      # Independent section components
│   │   │   ├── header.tsx       # Floating navigation bar & theme toggle
│   │   │   ├── hero.tsx         # Split-screen typography & role rotator
│   │   │   ├── about.tsx        # 3-panel narrative & stats strip
│   │   │   ├── skills.tsx       # Tabbed tech stack & architecture spotlight
│   │   │   ├── experience.tsx   # Chronological career & academic timeline
│   │   │   ├── projects.tsx     # Filterable project showcase cards
│   │   │   ├── certificates.tsx # Verified credentials & specialized engineering tracks
│   │   │   ├── contact.tsx      # Direct communication cards & contact form
│   │   │   └── footer.tsx       # Quick navigation & copyright
│   │   └── ui/            # shadcn/ui and custom primitives
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── badge.tsx
│   │       ├── input.tsx
│   │       ├── textarea.tsx
│   │       ├── separator.tsx
│   │       ├── section-heading.tsx
│   │       └── ticker.tsx
│   ├── config/
│   │   └── site.ts        # Global site metadata, URLs, and navigation links
│   ├── constants/         # Content collections (experiences, skills, projects, etc.)
│   ├── hooks/             # Custom React hooks (useScrollspy, useScrollProgress, etc.)
│   ├── lib/
│   │   └── utils.ts       # Standard cn() class merging utility
│   └── server/            # Sign-in, validation, database, uploads and email
├── tests/                 # Vitest tests
├── components.json        # shadcn configuration
├── next.config.ts         # Next.js configuration
├── package.json           # Dependencies and scripts
└── tsconfig.json          # TypeScript path aliases (@/*)
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v24
- [npm](https://www.npmjs.com/)
- A [PostgreSQL](https://www.postgresql.org/) database

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Ahmed-ElGabbas/A7medElGabbas.git
   cd A7medElGabbas
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set the environment variables:** copy `.env.example` to `.env` and fill it in. Each variable is explained there.

4. **Create the tables and the starting content** (new database only):
   ```bash
   npm run migrate
   npm run seed
   ```

5. **Start the local development server:**
   ```bash
   npm run dev
   ```

6. **Open in browser:**
   Navigate to [http://localhost:3000](http://localhost:3000) to view the portfolio, or `/admin` to edit it.

---

## 📜 Available Scripts

- `npm run dev` — Starts the development server with Turbopack on `http://localhost:3000`.
- `npm run build` — Compiles the optimized production bundle.
- `npm run start` — Runs the production build locally.
- `npm run lint` — Runs ESLint to inspect code quality.
- `npm run typecheck` — Checks the types.
- `npm test` — Runs the tests.
- `npm run migrate` — Applies migrations to your development database, and creates a new one after a change to `prisma/schema.prisma`. Never point it at the live database.
- `npm run seed` — Fills a new database. Running it again resets the admin password.
- `npm run seed:projects` — Adds missing project covers, write-ups and galleries to an existing database, and nothing else.
- `npm run vercel-build` — What Vercel runs: applies pending migrations, then builds.

---

## 📬 Contact & Connect

- **Name**: Ahmed ElGabbas
- **Email**: [ahmedelgabbas769@gmail.com](mailto:ahmedelgabbas769@gmail.com)
- **LinkedIn**: [Ahmed ElGabbas](https://www.linkedin.com/in/ahmed-elgabbas-33a186344)
- **GitHub**: [@Ahmed-ElGabbas](https://github.com/Ahmed-ElGabbas)
- **Location**: Cairo, Egypt

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
