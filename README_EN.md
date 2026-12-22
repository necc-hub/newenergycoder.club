# New Energy Coder Club Website

[![React](https://img.shields.io/badge/React-19.3.1-61dafb.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7.2-3178c6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3.8-646cff.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-38bdf8.svg)](https://tailwindcss.com/)
[![Deploy](https://img.shields.io/badge/Deploy-Vercel-000000.svg)](https://vercel.com/)

This repository contains the official website of New Energy Coder Club. It is built for new energy, embedded systems, robotics, and open-source collaboration scenarios, and provides club presentation, event publishing, project showcases, learning resources, technical documentation, and a membership application entry point.

- Live site: [https://newenergycoder.club](https://newenergycoder.club)
- Main repository: [https://github.com/necc-hub/newenergycoder.club](https://github.com/necc-hub/newenergycoder.club)
- Gitee mirror: [https://gitee.com/darrenpig/newenergycoder.club](https://gitee.com/darrenpig/newenergycoder.club)
- AtomGit mirror: [https://atomgit.com/cnec/newenergycoder.club](https://atomgit.com/cnec/newenergycoder.club)
- Historical archive repository (not a website mirror): [https://gitee.com/darrenpig/new_energy_coder_club](https://gitee.com/darrenpig/new_energy_coder_club)
- 中文文档: [README.md](./README.md)

## Overview

This project is a Vite-based React single-page application deployed on Vercel. In addition to the public-facing website, the repository also includes supporting scripts for Markdown document rendering, SEO static page generation, gallery thumbnail generation, member data synchronization, and search engine submission.

Core capabilities of the site include:

- Home, team, member profile, recruit roster, projects, events, gallery, innovation showcase, sponsors, alumni, timeline, and engineering pages
- Embedded and electronics learning paths, an electronics basics quiz, and learning update pages
- Markdown documentation browsing with technical docs layout and navigation
- Chinese and English language switching, dark mode, and responsive layouts
- A Feishu/Lark Base powered membership form submission API (`/api/join`)
- `/dashboard` and `/admin` pages behind mock authentication
- SEO resources (`robots.txt`, `sitemap*.xml`, `llms.txt`, `llms-full.txt`) and post-build static page generation
- Search submission (IndexNow) and project link checking helper scripts

## Tech Stack

- Frontend framework: React 19
- Language: TypeScript
- Build tool: Vite 8
- Styling: Tailwind CSS 4 + Radix UI + shadcn/ui
- Motion: GSAP + Framer Motion
- Routing: React Router
- State management: Zustand
- Markdown rendering: react-markdown + remark-gfm
- Internationalization: i18next + react-i18next
- Monitoring and analytics: Sentry + Vercel Analytics + Vercel Speed Insights
- Testing: node:test + Vitest + Playwright
- Deployment platform: Vercel

## Quick Start

### Requirements

- Node.js `22.x`
- pnpm `9+` (CI uses pnpm 10)

### Install Dependencies

```bash
git clone https://github.com/necc-hub/newenergycoder.club.git
cd newenergycoder.club
pnpm install
```

### Start the Development Server

```bash
pnpm dev
```

The default local address is [http://localhost:5173](http://localhost:5173).

### Common Commands

```bash
pnpm dev
pnpm build
pnpm preview
pnpm lint
pnpm test
pnpm test:e2e
pnpm generate:avatar-thumbnails
pnpm generate:gallery-thumbnails
pnpm fetch:gitee-team-stats
pnpm check:project-links
pnpm indexnow:push
pnpm indexnow:push:all
pnpm indexnow:dry
```

Command summary:

- `pnpm dev`: start the local development server
- `pnpm build`: run TypeScript build, bundle with Vite, and run `scripts/generate-static-pages.mjs` to generate static pages
- `pnpm preview`: preview the production build locally
- `pnpm lint`: run ESLint
- `pnpm test`: run `build/*.test.mjs` (`node:test`) and `src/**/*.test.ts` (Vitest) unit tests
- `pnpm test:e2e`: run Playwright smoke tests (builds and starts preview automatically; covers core routes, Markdown, light/dark theme; run `pnpm exec playwright install chromium` first)
- `pnpm generate:avatar-thumbnails`: generate member avatar thumbnails (requires `curl`)
- `pnpm generate:gallery-thumbnails`: generate event gallery thumbnails
- `pnpm fetch:gitee-team-stats`: fetch Gitee team statistics data
- `pnpm check:project-links`: check project link availability
- `pnpm indexnow:*`: submit site URLs to search engines

Maintenance scripts not wired to npm scripts:

- `node scripts/verify-structure-alignment.mjs`: verify architecture doc, routes, and auth implementation stay aligned
- `node scripts/sync-feishu-members.mjs`, `python scripts/sync_feishu_team.py`: sync Feishu member data into `src/lib/i18n/constants/team.ts`
- `python scripts/upload-to-r2.py`: upload portrait/image assets to Cloudflare R2 CDN
- `scripts/diagnostics/`: historical diagnostic scripts (image URL check, Vercel render check), run manually when needed

## Environment Variables

Copy the template first, then fill in real values:

```bash
cp .env.example .env.local
```

Common variables:

| Variable | Description | Required |
| --- | --- | --- |
| `VITE_SENTRY_DSN` | Sentry DSN | No |
| `VITE_APP_VERSION` | Site version | No |
| `VITE_APP_NAME` | Site name | No |
| `VITE_APP_DESCRIPTION` | Site description | No |
| `VITE_API_BASE_URL` | Base URL for frontend API calls | No |
| `VITE_ASSISTANT_PROVIDER` | AI assistant provider, supports `mintlify` or `dify` | No |
| `VITE_DIFY_EMBED_TOKEN` | Dify embed token | Required when `provider=dify` |
| `VITE_DIFY_BASE_URL` | Dify service URL | No |
| `FEISHU_APP_ID` | Feishu app ID | Required when enabling join form backend write |
| `FEISHU_APP_SECRET` | Feishu app secret | Required when enabling join form backend write |
| `FEISHU_JOIN_BASE_APP_TOKEN` | Feishu Bitable app token | Required when enabling join form backend write |
| `FEISHU_JOIN_TABLE_ID` | Feishu Bitable table ID | Required when enabling join form backend write |
| `FEISHU_JOIN_FIELD_*` | Form field mapping | Required when enabling join form backend write |
| `R2_ENDPOINT` | Cloudflare R2 endpoint | Required when using upload script |
| `R2_ACCESS_KEY_ID` | Cloudflare R2 access key | Required when using upload script |
| `R2_SECRET_ACCESS_KEY` | Cloudflare R2 secret key | Required when using upload script |
| `R2_BUCKET` | R2 bucket name (defaults to `docs`) | No |

Notes:

- Frontend environment variables use the `VITE_*` prefix.
- Secrets should only be stored locally or in the deployment platform and should never be committed to Git.
- `api/join.ts` uses the `FEISHU_*` variables to write membership applications into a Feishu Bitable.
- `scripts/upload-to-r2.py` uses the `R2_*` variables to upload image assets to the CDN (`cdn.newenergycoder.club`).

## Project Structure

```text
newenergycoder.club/
├─ api/                   # Vercel Serverless Functions (join.ts)
├─ build/                 # Vite manual chunks config and node:test unit tests
├─ docs/                  # Project docs (SEO, roadmap, plans, update notes, archive)
│  ├─ archive/            # Historical analysis documents
│  ├─ superpowers/        # Design and implementation plans
│  └─ updates/            # Content update records
├─ public/                # Static assets and public docs
│  ├─ docs/               # Markdown docs (brand/events/getting-started/resources/technical/tutorials)
│  ├─ images/             # Site images and galleries
│  └─ fonts/              # Font files
├─ scripts/               # Build, sync, and submission scripts
│  └─ diagnostics/        # Manual diagnostic scripts
├─ src/
│  ├─ assets/             # Icons, logos, and images imported by source code
│  ├─ components/         # Business components and shared UI (auth/events/forms/home/layout/markdown/team/ui, etc.)
│  ├─ config/             # Site and feature configuration
│  ├─ contexts/           # Context state
│  ├─ data/               # Site data (projects, events, learning, updates, etc.)
│  ├─ hooks/              # Custom hooks
│  ├─ image/              # Member/sponsor/team photos grouped by role
│  ├─ lib/                # Base utilities, constants, i18n, and team data
│  ├─ pages/              # Page-level components
│  ├─ services/           # Document, cache, and link processing services
│  ├─ store/              # Zustand store
│  ├─ styles/             # Standalone stylesheets
│  ├─ types/              # Type definitions
│  └─ utils/              # Shared utility functions
├─ tests/e2e/             # Playwright smoke tests
├─ .github/workflows/     # CI (build/test/e2e) and mirror sync workflows
├─ vercel.json            # Vercel build, redirect, routing, and header config
├─ .env.example           # Environment variable template
├─ vite.config.ts         # Vite build and dev proxy config
├─ vitest.config.ts       # Vitest config
├─ playwright.config.ts   # Playwright config
├─ tailwind.config.js     # Tailwind config
├─ eslint.config.js       # ESLint config
└─ pnpm-lock.yaml         # pnpm lockfile
```

## Routes

Main routes are defined in `src/App.tsx`:

- `/` home, `/projects`, `/events`, `/resources`, `/contact`
- `/team`, `/team/member/:memberId`, `/team/roster`
- `/gallery`, `/innovation`, `/sponsors`, `/alumni`, `/timeline`, `/engineering`
- `/learning/*` learning paths and electronics quiz, `/updates/electronics-learning`
- `/docs/technical/*` and `/docs/:category/*` docs pages, `/markdown/*` Markdown viewer
- `/join`, `/join/form` membership entry, `/dashboard`, `/admin` (mock auth)

## Deployment

The project is deployed to Vercel by default. Key settings are defined in `vercel.json`:

- Install command: `pnpm install --frozen-lockfile`
- Build command: `pnpm build`
- Output directory: `dist`
- Redirects: `/getting-started*` and `/docs/getting-started*` permanently redirect to `https://docs.newenergycoder.club/start-here`
- Routing strategy: SPA routes are rewritten back to `index.html`
- Caching and headers: long-term caching for `assets`, plus `X-Content-Type-Options`, `X-Frame-Options`, and related headers

To validate the production build locally:

```bash
pnpm build
pnpm preview
```

CI (`.github/workflows/ci.yml`) runs `pnpm build`, `pnpm test`, and Playwright smoke tests on pushes to `main` and on pull requests.

## Development Notes

- Documentation content is mainly maintained under `public/docs/`; update records live in `docs/updates/`
- Membership form backend logic is in `api/join.ts`
- Team member data lives in `src/lib/i18n/constants/team.ts`, with photos under `src/image/`
- Technical docs, learning paths, and resource pages all depend on Markdown content and frontend rendering components
- The build pipeline also runs `scripts/generate-static-pages.mjs` to generate SEO static pages
- After changing docs or member data, run `node scripts/verify-structure-alignment.mjs` and `pnpm check:project-links` for consistency and link checks

## Contribution Notes

- Prefer using `pnpm`
- Run at least `pnpm lint` and `pnpm test` before committing
- When editing documentation, also verify internal links and navigation structure
- When introducing environment variables or third-party integrations, update both `.env.example` and the related docs

## License

Original NEC source code in this repository is released under the [MIT License](./LICENSE); see the root `LICENSE` file for the full text.

The following assets and dependencies keep their own licenses and are not relicensed under MIT (see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for details):

- Team logos/trademarks, member avatars and portraits (`src/image/`), sponsor logos, and vendor product images belong to their respective rights holders;
- Bundled Inter and JetBrains Mono fonts are licensed under the SIL Open Font License 1.1 (`public/fonts/OFL.txt` and `public/fonts/JetBrainsMono-OFL.txt`);
- `gsap` / `@gsap/react` are used under the GSAP Standard 'no charge' license;
- External RoboWiki code and curated datasets pulled via `robopedia.lock.json` are governed by AGPL-3.0 and are never bundled into this repository or `dist`.
