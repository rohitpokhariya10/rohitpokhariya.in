# SEO audit: rohitpokhariya.in (new build)

| | |
| --- | --- |
| Date | 2026-12-14 |
| Target | Local production build of this repository: `SITE_ENV=production npm run build && SITE_ENV=production next start -p 3100`, audited at `http://localhost:3100`. Canonical origin in the markup: `https://rohitpokhariya.in` |
| Skill | Claude SEO 2.7.1, installed at `~/.claude/skills/seo` (`/seo doctor`: ready, browser ready, manual mode). Local auditing uses the skill's documented operator opt-in `CLAUDE_SEO_LOCAL_TARGETS=localhost:3100` |
| Skill scripts run | `page_checks.py` (47 deterministic on-page checks) on all 7 indexable URLs, twice (before and after fixes) |
| Other checks | JSON-LD extraction and `@id` cross-reference check, robots/sitemap/status-code/canonical/robots-meta sweep with `curl`, Lighthouse 13.8.0 (mobile and desktop, simulated throttling), axe-core WCAG 2.1 A/AA in the e2e suite, read-only header check of the current live host |
| Not audited | The old live portfolio or the reference site. The full `/seo audit` crawl was not run: its subagents follow the production sitemap URLs to the live host (`rohitpokhariya.in`), which still serves a preview build, so they would audit the wrong site |

## Indexable pages

| URL | Title (length) | Description (length) | H1 | Words | Robots |
| --- | --- | --- | --- | --- | --- |
| `/` | Rohit Singh Pokhariya \| Full Stack Developer (44) | 156 | 1 | 480 | index, follow |
| `/projects` | Projects \| Rohit Singh Pokhariya (32) | 150 | 1 | 163 | index, follow |
| `/projects/bidarena` | BidArena real-time auction engineering \| Rohit Singh Pokhariya (62) | 151 | 1 | 296 | index, follow |
| `/projects/studynotion` | StudyNotion AWS e-learning platform \| Rohit Singh Pokhariya (59) | 145 | 1 | 282 | index, follow |
| `/experience` | Experience and education \| Rohit Singh Pokhariya (48) | 152 | 1 | 197 | index, follow |
| `/contact` | Contact \| Rohit Singh Pokhariya (31) | 140 | 1 | 48 | index, follow |
| `/experiments` | Experiments \| Rohit Singh Pokhariya (35) | 155 | 1 | 91 | index, follow |

The experiment demos (`/experiments/*`) and the print résumé (`/resume`) are `noindex, follow`, as are all preview and local builds without `SITE_ENV=production`. Unknown paths such as `/nope` return HTTP 404.

## Findings and fixes

| # | Finding (skill id) | URLs | Severity | Action | Retest |
| --- | --- | --- | --- | --- | --- |
| 1 | `canonical-points-elsewhere`: `https://rohitpokhariya.in/…` currently 308-redirects to `https://www.rohitpokhariya.in/…` | all 7 | High, launch-blocking | Not a code issue. The canonical origin in the brief is the apex, but the existing Vercel domain setup makes `www` primary. At launch, set the apex as primary in Vercel and redirect `www` → apex (see `docs/deployment-checklist.md` §5) | Open until launch |
| 2 | `heading-level-skip`: cards were h3 directly under the page h1 | `/projects` | Low | Cards take `headingLevel={2}` on /projects and stay h3 under the home section h2 | Passed |
| 3 | `title-not-reflected-in-content`: "Rohit Singh Pokhariya" not in the visible text | `/projects` | Medium | Intro now reads "Two full stack builds from Rohit Singh Pokhariya’s résumé." | Passed |
| 4 | `first-image-lazy-loaded`: BidArena preview above the fold | `/projects` | Medium | First card's preview uses `loading="eager"` | Passed |
| 5 | `meta-description-too-long` (173 chars) | `/experiments` | Medium | Rewritten to 155 characters, same facts | Passed |
| 6 | `first-image-lazy-loaded`: a memory-folder photo | `/` | Medium → Low | Kept lazy. It is decorative gutter art (`alt=""`, shown from 768 px), not the LCP element (Lighthouse names the About text). Eager loading would compete with real content | Accepted |
| 7 | `title-too-long` (62 chars) | `/projects/bidarena` | Medium → Low | Kept. Display-truncation heuristic only; the brief asks for a "real-time auction engineering" focus and the brand suffix comes from the shared template | Accepted |
| 8 | `thin-content` (<200 words) | `/contact` (48), `/experiments` (91), `/projects` (163), `/experience` (197) | Medium → Info | Kept. Contact, listing and résumé-style pages; Google publishes no word minimum, and the brief forbids filler copy | Accepted |
| 9 | `wide-dom-node`: an `<svg>` with 68 children | `/` | Low | Kept. It is the stadium poster (pixel rows); it renders once and Lighthouse reports TBT 20 ms on mobile | Accepted |
| 10 | Mobile LCP 4.2 s, performance 76 (Lighthouse) | `/` (and `/experience` 3.3 s) | High (CWV) | Above-the-fold `[data-reveal]` text was hidden until hydration and then faded for 400 ms + stagger; Chrome records LCP only after the fade, and simulated throttling then counts every script as blocking. An inline script now shows in-view reveal elements at first paint without the fade; below-the-fold reveals are unchanged (`src/lib/reveal-boot.ts`) | Mobile LCP 0.9 s, performance 100 |

No `invalid-jsonld`, `missing-*`, `noindex`, `images-missing-alt`, `images-missing-dimensions`, `links-without-text`, `generic-anchor-text`, `mixed-content`, `ai-directive-text` or URL-format findings were raised on any page.

## Structured data

- `/`: `ProfilePage` (`https://rohitpokhariya.in/#profilepage`) with `mainEntity` `Person` (`#person`): name, url, jobTitle "Full Stack Developer", email, Noida address, `sameAs` GitHub, LinkedIn and LeetCode, `alumniOf` Graphic Era Hill University, `worksFor` Head Field Solutions Pvt. Ltd., `knowsAbout` from the visible tech stack.
- `/projects/bidarena`: `BreadcrumbList` + `SoftwareSourceCode` (`#code`) with `codeRepository` `https://github.com/Subham3008/bidarena` and Rohit as **contributor** (he did not own the repository).
- `/projects/studynotion`: `BreadcrumbList` + `SoftwareSourceCode` with Rohit as **author**.
- `/projects`, `/experience`, `/contact`, `/experiments`: `BreadcrumbList`.
- All blocks parse as JSON. Every `@id` reference resolves to `https://rohitpokhariya.in/#person`, defined on `/`. No ratings, reviews, awards or invented affiliations are claimed, and every value appears on the page. JSON-LD is escaped, so no `</script>` or comment markup can break out of it.
- FAQ and HowTo markup are not used.

## Technical checks

- **robots.txt** (production): `User-Agent: * / Allow: /`, `Host:` and `Sitemap: https://rohitpokhariya.in/sitemap.xml`. In non-production builds it allows crawling but lists no sitemap, so crawlers can read the pages' `noindex`.
- **sitemap.xml**: exactly the 7 indexable URLs above, all 200 with self-referencing canonicals. There is no `lastmod`, because no true modification dates are tracked. Filters, query URLs, demos, `/resume`, API paths and the 404 page are excluded. Non-production builds return an empty `urlset`.
- **Canonicals**: absolute and self-referencing on every route, with `metadataBase` = `https://rohitpokhariya.in`. Query strings such as `/projects?q=…` canonicalise to `/projects`.
- **Open Graph and Twitter**: every route has `og:title`, `og:description`, `og:url`, `og:image` (an absolute 1200×630 PNG from `/opengraph-image`, with alt text) and `twitter:card=summary_large_image`. `og:type` is `profile` on home, and `og:locale` is `en_IN`.
- **Icons**: `/icon` and `/apple-icon` are PNG RP monograms generated in code.
- **Document**: `lang="en"`, one `h1` per page, logical heading order, viewport meta, charset.
- **Internal linking**: every indexable page links from the header, footer, command palette or body copy. Project detail pages link back to `/projects` and to each other through breadcrumbs.
- **Images**: `next/image` with fixed dimensions and `sizes`, WebP sources, alt text on content images, and decorative images marked `aria-hidden`.
- **Rendering**: all indexable content is in the server HTML. With JavaScript disabled, every reveal element is visible (checked with Playwright).

## Lighthouse (lab, local production build)

Lighthouse 13.8.0, Chrome 158, default simulated throttling (mobile: Moto G Power, slow 4G; desktop preset). Localhost has no real network latency, so expect production TTFB to add to these numbers.

| Route | Mobile perf / a11y / BP / SEO | Mobile LCP · TBT · CLS | Desktop perf / a11y / BP / SEO | Desktop LCP |
| --- | --- | --- | --- | --- |
| `/` | 100 / 100 / 100 / 100 | 0.9 s · 20 ms · 0 | 100 / 100 / 100 / 100 | 0.2 s |
| `/projects` | 100 / 100 / 100 / 100 | 0.9 s · 20 ms · 0 | 100 / 100 / 100 / 100 | 0.2 s |
| `/projects/bidarena` | 100 / 100 / 100 / 100 | 1.3 s · 30 ms · 0 | 100 / 100 / 100 / 100 | 0.3 s |
| `/projects/studynotion` | 100 / 100 / 100 / 100 | 0.9 s · 40 ms · 0 | 100 / 100 / 100 / 100 | 0.2 s |
| `/experience` | 100 / 100 / 100 / 100 | 0.9 s · 60 ms · 0 | 100 / 100 / 100 / 100 | 0.2 s |
| `/contact` | 100 / 100 / 100 / 100 | 0.9 s · 50 ms · 0 | 100 / 100 / 100 / 100 | 0.2 s |
| `/experiments` | 100 / 100 / 100 / 100 | 0.9 s · 20 ms · 0 | 100 / 100 / 100 / 100 | 0.2 s |

Before the reveal fix, mobile `/` scored 76 (LCP 4.2 s, TBT 410 ms) and mobile `/experience` scored 92 (LCP 3.3 s).

**Field data (CrUX, INP)**: none is available yet, because the domain has no Chrome UX Report data for this build. INP can only be measured in the field after launch.

**Accessibility**: Lighthouse scores 100 on all 7 routes. The e2e suite also runs axe-core WCAG 2.1 A/AA in both themes on 12 routes (including every experiment and the 404 page) and finds no violations.

## Current live host (read-only check, 2026-12-14)

- `https://rohitpokhariya.in/` → 308 → `https://www.rohitpokhariya.in/` (Vercel). `http://` → 308 → `https://`.
- `www` is served through Cloudflare. Its `robots.txt` is Cloudflare's managed file: `Content-Signal: search=yes, ai-train=no` plus `Disallow: /` for AI training crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot and others). Cloudflare will keep serving that file instead of this app's `robots.txt` until the setting is changed. Whether to block AI crawlers is Rohit's call; it does not affect Google Search.
- The live `www` site is **already serving this repository's latest `main`**, deployed by Vercel's Git integration, as a non-production build: `noindex, nofollow` and an empty sitemap. Nothing is indexable yet, but every push to `main` currently redeploys it.
- No `google-site-verification` meta tag was found on the live home page. If Search Console was verified by DNS TXT record, keep that record.

## Deferred (launch only, needs Rohit's permission)

1. Make `rohitpokhariya.in` the primary domain in Vercel, redirect `www` → apex, then re-run `page_checks.py` against the live URLs. Finding 1 should disappear.
2. Set `SITE_ENV=production` on the Production environment only, and confirm `index, follow` plus the sitemap line in robots.txt.
3. Decide on the Cloudflare managed robots.txt, then check that `https://rohitpokhariya.in/robots.txt` lists the sitemap.
4. Run `transport_check.py https://rohitpokhariya.in` (TLS, HSTS, security headers) and `sitemap_discovery.py https://rohitpokhariya.in --expand`. Both need the live host.
5. Rich Results Test on `/` and `/projects/bidarena`, then a social-card preview check.
6. Search Console: domain property, sitemap submission, URL Inspection on `/`, `/projects/bidarena` and `/projects/studynotion`. Then CrUX/INP once field data exists. Indexing and ranking are not guaranteed.
7. Optional: the full `/seo audit https://rohitpokhariya.in` once the production build is live.
