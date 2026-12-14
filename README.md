# rohitpokhariya.in

Portfolio of **Rohit Singh Pokhariya**, a full stack developer in Noida, India. It covers his projects, experience, skills and contact details, plus a small set of interactive UI experiments.

Built with Next.js (App Router), React Server Components, TypeScript and Tailwind CSS.

## Features

- **Home.** A pixel-stadium banner with a playable football game, an RP monogram profile, About, a contact strip, featured projects with a filter, experience, a searchable tech stack, a GitHub contribution heatmap and a closing contact band.
- **Projects.** `/projects` lets you search by title, description and technology, and filter by category. Each project opens in a modal from the grid and has its own shareable page at `/projects/<slug>`.
- **Experience.** `/experience` lists the roles, education and achievements.
- **Contact.** `/contact` has a server-action form with validation, a honeypot, rate limiting and honest pending, error and success states. If no mail provider is configured, it falls back to a mailto draft.
- **Experiments.** Six standalone demos under `/experiments`: memory box, vending machine, a physics 404 sign, type motion, the crowd and year complete.
- **Shell.** A blueprint intro (once per session), a command palette (⌘K / Ctrl+K), light and dark themes with no flash, a section rail, opt-in sound and a reduced-motion mode.
- **SEO.** Per-route metadata and canonicals, JSON-LD (ProfilePage, Person, BreadcrumbList, SoftwareSourceCode), a generated sitemap and robots.txt, Open Graph and Twitter images, and real 404 responses.

## Getting started

Requires Node.js 20.9 or newer. This repository was developed on Node 26 with npm 11.

```sh
npm install
cp .env.example .env.local   # optional; every variable has a safe default
npm run dev                  # http://localhost:3000
```

> If you add a new route folder while `next dev` is running and it 404s, restart the dev server. A long-running dev server can miss route folders created after it started.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server (`npm start -- -p 3100` for a spare port) |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit tests (filters, URLs, dates, game scoring, contact validation, GitHub parsing) |
| `npm run test:e2e` | Builds, then runs Playwright on two production servers (ports 3200 and 3201) |
| `npm run icons` | Regenerates the technology icons from Simple Icons |

The end-to-end suite runs in installed Google Chrome (`channel: "chrome"`). It never sends real email: one server uses the mock mail provider and the other has no mail configuration.

## Environment variables

See [`.env.example`](.env.example). All are optional locally.

| Variable | Purpose |
| --- | --- |
| `SITE_ENV` | Set to `production` **only** on the production deployment. Anything else marks every page `noindex` and drops the sitemap from robots.txt. Crawling stays allowed so crawlers can read the `noindex` |
| `GITHUB_TOKEN` | Read-only token for the contribution calendar. It is used server-side only and cached for 6 hours. Without it, the section links to the GitHub profile |
| `GITHUB_DISABLE_FETCH` | `1` skips the GitHub request (offline builds, tests) |
| `MAIL_PROVIDER`, `MAIL_FROM`, `RESEND_API_KEY` | Contact form delivery through Resend with a verified sender. Leave them empty to use the mailto fallback |
| `CONTACT_RATE_LIMIT` | Messages per sender IP per 10 minutes (default 3) |
| `NEXT_PUBLIC_RESUME_PDF` | `1` links résumé actions to `/resume.pdf`. Leave it unset to use the printable `/resume` page |

## Project structure

```
src/
  app/
    (site)/        Pages inside the portfolio shell; @modal holds the intercepted project dialog
    (lab)/         Full-screen experiment routes without the shell
    (print)/       Printable résumé
    robots.ts, sitemap.ts, icon.tsx, opengraph-image.tsx, not-found.tsx
  components/
    layout/        Header, page frame, section bands, side rail, footer
    sections/      Server-rendered home sections
    interactive/   Small client islands (theme, command menu, game dialog, decor)
    experiments/   The six demos
  data/portfolio.ts  All profile, project, role, skill and experiment data (typed)
  lib/             Filters, dates, schema builders, game engine
  lib/server/      GitHub, mail, rate limiting, OG rendering (server only)
tests/unit, tests/e2e
docs/              Reference notes, visual fidelity audit, SEO audit, deployment checklist
```

## Replacing content and assets

- **Text and links**: edit `src/data/portfolio.ts`. Every page, the command palette, the JSON-LD and the sitemap read from it.
- **Profile photo**: no photo was supplied, so the profile shows two RP monogram treatments (`src/components/interactive/AvatarSwitch.tsx`). To use a photo, add a square `public/images/rohit.webp` and render it with `next/image` in the profile avatar.
- **Memory photos**: replace `public/images/memories/memory-*.webp` and the captions in `src/data/memories.ts`.
- **Project images**: put them in `public/images/projects/<slug>.webp` and reference them from the project record.
- **Résumé PDF**: the source PDF contains a phone number, so it is gitignored and not published. Once publication is approved, copy it to `public/resume.pdf`, remove that path from `.gitignore` and set `NEXT_PUBLIC_RESUME_PDF=1`.

## Deployment

The site targets Vercel, with the canonical origin `https://rohitpokhariya.in`. Follow [docs/deployment-checklist.md](docs/deployment-checklist.md). It covers preview `noindex`, environment scopes, production verification, the DNS review and rollback.

## Documentation

- [docs/reference.md](docs/reference.md): how the design reference was inspected, with measured geometry
- [docs/visual-fidelity-audit.md](docs/visual-fidelity-audit.md): the side-by-side comparison with the reference and the remaining differences
- [docs/seo-audit.md](docs/seo-audit.md): SEO audit findings, fixes and launch checks
- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md): licences and credits

## Licence

© Rohit Singh Pokhariya. All rights reserved. Third-party components keep their own licences (see the notices).
