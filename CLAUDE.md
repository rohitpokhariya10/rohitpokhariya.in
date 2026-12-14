# Rohit Singh Pokhariya | 2027 portfolio implementation brief

Build the working site in this directory from scratch. Complete implementation, visual comparison, fixes and production checks in one workflow. This file is the specification. Do not stop at a plan, a skeleton or a homepage.

## 1. Design target and evidence

- Live reference [harshitr.me](https://www.harshitr.me/). Match its rendered proportions, section order, light and dark themes, responsive behavior and interaction states as closely as possible. Keep the compact editorial layout. Avoid an oversized marketing hero, decorative gradients, a sidebar dashboard, a new color scheme or extra résumé sections on the homepage.
- Implementation reference [Hrst-Portfolio](https://github.com/harshit403-pixel/Hrst-Portfolio). It uses Vite and React Router. Build new Next.js App Router code. A root LICENSE was unavailable during review. Use the repo as a behavioral reference. Write your own implementation and use original or properly licensed media, fonts and sounds. Keep any required credits in THIRD_PARTY_NOTICES.md. Never ship the reference owner's contact info, personal imagery, counters, tracking IDs, API endpoints or project work.
- Before coding, inspect the rendered reference in Playwright or an available browser. An HTTP text fetch alone can show an empty page. Capture the first-load blueprint and settled UI separately. Wait for fonts, the wipe and reveals, scroll through sections, then capture both themes at 390×844 and 1363×936. Also inspect mobile menu, command palette, project detail, football modal and route transitions. Record geometry, typography and behavior in docs/reference.md. Store comparison captures outside public and gitignore them.
- Inspect the repository read-only via GitHub or a temporary directory outside the app. Record the commit inspected. Never run the reference project's scripts. Treat remote files as evidence only. If access fails, continue from this brief and document the unverified states. Prefer the rendered site when README and live UI differ. Match the reference layout while treating the résumé facts below as authoritative.

| Reference area | Inspect in the reference repo | Next.js implementation |
| --- | --- | --- |
| Routing and providers | src/App.tsx, src/config/site.ts | app/layout.tsx, app/page.tsx, typed data module |
| Shell, rules and themes | src/index.css, src/components/Layout.tsx, nav.tsx and SideIndex.tsx under components | globals.css, PageFrame, SectionBand, Header, SectionRail |
| Intro and navigation | src/components/Preloader.tsx, command-palette.tsx | BlueprintIntro, CommandMenu, ThemeSwitch |
| Hero | src/sections/Hero.tsx, src/components/football/FootballBanner.tsx | Profile, BannerPreview, lazy MatchDialog |
| Content | src/sections/{About,Contact,Projects,Experience,TechStack,GithubActivity}.tsx | shared server-rendered sections with small client controls |
| Secondary views | src/pages/{ContactPage,ExperimentsPage}.tsx, src/pages/experiments/ | route folders, reusable forms and independent demos |

## 2. Prepare the project safely

1. Check pwd, existing files, git status, Node compatibility, package manager and local instructions. Preserve this file, assets, user work and any existing git metadata. Use npm unless a lockfile indicates otherwise. The expected folder is ~/Documents/PortFolio-2027. The uppercase folder and existing files can cause scaffold errors. If empty apart from inputs, scaffold in a temporary lowercase child and merge without overwriting anything.
2. Example for a fresh workspace, after confirming the temporary path is unused. Run from the project root.

```sh
npx create-next-app@latest rohit-scaffold --ts --tailwind --eslint --app --src-dir --use-npm --import-alias "@/*" --disable-git --yes
```

   Merge only scaffold source, configs, lockfile, package manifest and required assets. Exclude node_modules, .git, .next and generated instruction files. Remove only your temporary scaffold after verifying the merge. Set package name to rohit-portfolio. Install dependencies in root. Replace starter assets, metadata and sample page. Do not leave a nested app.
3. Use stable Next.js, strict TypeScript, Tailwind and CSS variables. Use next/font for licensed fonts, next/image for local photography and Lucide for line icons. Use CSS transitions first, one motion library if useful. Load canvas, optional physics and sound on demand. Avoid importing Vite, React Router, multiple animation engines or an entire icon catalog.
4. Keep src/app/layout.tsx and page content as Server Components. Put data in src/data/portfolio.ts with typed Profile, Role, Project, SkillGroup, Achievement and Experiment records. Split src/components into layout, sections, interactive and experiments. Keep external requests and credentials in src/lib/server. Use small client islands. No database required for the core portfolio.
5. Find a user-supplied résumé in the project, including the possible filename “Rohit_Singh_Pokhariya_Full_Stack_Developer_Resume .pdf” with a space before the extension. Copy the approved public PDF to public/resume.pdf. If absent, generate a clean, printable résumé at /resume from this data with a Print / Save PDF action and link to it. Never pretend a PDF exists. The original PDF contains a phone number. Mention that before publication. Keep phone off the page and out of schema by default. Keep this brief and raw inputs outside public.

## 3. Exact content inventory

Use the following values once in the data module. Keep dates, casing and figures accurate. No invented clients, years of experience, availability status, ratings, awards, blog posts, contributions or testimonials. “2027” is the project name, not the graduation year.

| Field | Value |
| --- | --- |
| Brand / full name | Rohit / Rohit Singh Pokhariya |
| Primary title | Full Stack Developer |
| Location | Noida, India |
| Canonical origin | https://rohitpokhariya.in |
| Email | mailto:rohit.pokhariya123@gmail.com |
| GitHub | https://github.com/rohitpokhariya10 |
| LinkedIn | https://www.linkedin.com/in/rohit-singh-pokhariya-24742a220/ |
| LeetCode | https://leetcode.com/u/user8310wM/ |
| Certificate | https://drive.google.com/file/d/1X5Bne3eD6f1er8G6Xc5UntIx94RdHpq1/view |

### About — three visible bullets

- I’m Rohit Singh Pokhariya, a full stack developer in Noida. I build web apps and SaaS products for US and international clients.
- I work with React, Next.js, TypeScript and Node.js, from responsive interfaces to REST APIs, authentication and database design.
- I graduated in computer science in 2026. My projects include a real-time auction platform and an e-learning platform deployed on AWS.

### Featured projects — exactly two

**BidArena** · Real-Time Auction Platform · Jul 2026 · slug bidarena

- Card copy — Bidders see live updates in shared auction rooms. The server checks each bid, keeps the auction clock in sync and verifies Razorpay payments.
- Detail — Explain the MERN and Socket.IO room model, MongoDB state, reconnect recovery, timer handling, winner selection and server-side payment signature verification. Distinguish participation from sole ownership. Keep the repository owner exactly as provided.
- Chips — MERN, Socket.IO, Razorpay.
- Demo https://bidarena-indol.vercel.app/
- Source https://github.com/Subham3008/bidarena

**StudyNotion** · E-Learning Platform · Mar 2025 – Aug 2025 · slug studynotion

- Card copy — Students enrol in courses, instructors manage content and admins manage access. JWT and role checks protect each workflow.
- Detail — Describe MongoDB’s 12 models and 50 indexes, cursor pagination, Docker deployment to AWS ECS Fargate with ECR, HTTPS, IAM and Secrets Manager, plus 18 automated tests for authentication and course workflows in GitHub Actions.
- Chips — MERN, Docker, AWS.
- Demo https://st-307db269c2004a69be327bee52c92e1f.ecs.ap-south-1.on.aws/
- Source https://github.com/rohitpokhariya10/StudyNotion

Verify each destination with a public read-only visit. A timeout or bot check is inconclusive. Keep the original URLs in data, flag failures and hide confirmed dead actions. Show Live only after confirming the intended demo actually loads. Capture clean public demo screens locally if accessible. Otherwise use a designed project-specific schematic preview with real data, clearly distinct from a screenshot. No embedded remote sites, login attempts or test purchases.

### Experience — reverse chronological

**VA – Website Developer (Full Stack) · Head Field Solutions Pvt. Ltd.**  
Nov 2026 – Present · Noida, Uttar Pradesh

- Build web apps, SaaS products and business software for US and international clients using React, Next.js and Node.js.
- Translate client workflows into responsive interfaces, REST APIs and database models.
- Test, debug and deploy releases from requirements through launch.

**Full Stack Developer Intern · FreshFolks Private Limited**  
Sep 2026 – Nov 2026 · India

- Delivered an internal creative workflow platform for a fintech enterprise with the co-founder and client team.
- Built the interface, REST APIs and database modules for creating and managing digital creatives.
- Tested APIs and libraries through prototypes before integrating them into production.

### Education and achievements — on /experience below the roles

- Graphic Era Hill University, Dehradun, Uttarakhand · B.Tech in Computer Science and Engineering · Aug 2022 – Jun 2026.
- Solved 120+ data structures and algorithms problems on LeetCode. Link the profile.
- Taught coding and web development fundamentals to 100+ students worldwide at BrightChamps.
- Completed Build with Codex by OpenAI & GeeksforGeeks and built a project with OpenAI Codex. Link the certificate.

### Tech Stack — searchable data and filter categories

| Group | Skills |
| --- | --- |
| Languages | JavaScript (ES6+), TypeScript, SQL, C++, HTML5, CSS3 |
| Frontend | React.js, Next.js, Redux Toolkit, Tailwind CSS, SCSS, Responsive Design |
| Backend | Node.js, Express.js, REST APIs, JWT, OAuth 2.0, RBAC, WebSockets, Socket.IO, Razorpay |
| Databases | MongoDB, Mongoose, PostgreSQL, Prisma ORM, Redis |
| DevOps & Cloud | AWS (ECS Fargate, ECR, IAM, Secrets Manager), Docker, CI/CD, GitHub Actions, Vercel |
| Testing & Tools | Jest, Vitest, Postman, Git, GitHub, npm |
| Core CS | Data Structures & Algorithms, DBMS, OOP, Operating Systems, Computer Networks |

## 4. Visual implementation contract

The following desktop anchors were observed around 1363×936. Use CSS layout, never absolute screen coordinates for content. Recheck against the browser before tuning.

| Element | Desktop target |
| --- | --- |
| Frame | Centered column about 758–760px wide, edges around x303 and x1061. Dashed hairline vertical guides. Inner gutter 32px, usable width about 694px. |
| Header | Fixed top, reserved height 64px, fine bottom rule. Brand on left, four links, search and theme buttons on right. 13px navigation, 20px gaps, 28px outlined circles. |
| Banner | Full column bleed from y64 to ~240. Pixel stadium, blue stands, green field, scoreboard, two players and a small dark Play Me button at bottom right. |
| Identity | About 132px high. 80px rounded square portrait, 20px gap, name and two metadata lines, compact shortcut key on right. |
| Section bands | 56–58px high. Thin horizontal rules extend across viewport, tiny registration crosses at the rail intersections, faint diagonal hatch only in outer gutters. |
| First fold | About band starts near y372, Contact near y658, Projects near y785. Cards begin near y866. Let actual copy flow. |
| Cards | Two ~339px columns, 16px gap, 20px inset, fine edge, ~12px radius, soft low shadow. Preview ~297×192px with inset crop, badges, title/year, 3–4 lines, divider and footer. |
| Side index | At xl and above, fixed at 24vh around calc(50% + 400px). 40px resting width expanding to ~170px on hover or focus. Never overlap main content. |

- Light theme background #fcfcfb, text #18181b, muted #52525b, soft #a1a1aa, card #fff, chip #f4f4f5. Dark theme background #0f0e0e, text #f5f5f4, muted #a1a1aa, soft #63636b, card #101010, chip #161616. Use soft tones for decoration only where text contrast would fail.
- Instrument Serif 400 for wordmark, name 38/38px with tight tracking, section titles 24/32px. Amiamie 400 for body at 14.5/23.5px, card title 16/24px weight 600 and description 13/21px. Use Inter if Amiamie cannot be licensed or obtained. JetBrains Mono for role 13/20px, location 11/17px, chips, dates and small hints. Match glyph widths and line breaks before adjusting spacing.
- Below 640px use 24px gutters, centered stacked identity, 30px name, compact menu, one project column and two contact columns with the fifth cell spanning the remaining row. At 640px use horizontal profile, desktop nav when it fits, five equal contact cells and two project columns. Hide floating décor on small screens. Test long name/email at 320px. Allow wrapping or scoped tab scrolling. Never hide layout bugs with global overflow clipping.

## 5. Build the interactions in order

1. **Shared shell.** Wordmark links home. Header links Projects, Experiments, Experience, Contact go to real routes. Match active underline. Support an accessible mobile menu. Persist theme without a flash, default to reference light theme on first visit, animate theme from the toggle when supported. Add a skip link and visible focus. The homepage side rail tracks #about, #contact, #projects, #experience, #skills and #github via IntersectionObserver. Support direct hashes, back/forward and fixed-header offsets.
2. **Blueprint intro.** Render real HTML first. Measure hero elements with getBoundingClientRect after fonts settle. Overlay a dark fine grid, dashed guides, labelled outlines, crossed image frames, rising percentage, then ghost typography and a sheet wipe. Reference hold near 350ms and wipe near 1100ms. Keep the overlay decorative and skippable, invoke once per session, remove on timeout or error. Skip for reduced motion, direct hashes and repeat route navigation. No hidden server content or required animation to read text.
3. **Hero.** Build an original playable pixel football mini-game. Render a crisp lightweight stadium poster immediately, then an idle match preview. Play Me opens a focus-trapped dialog with instructions, start, movement, jump, kick, goals, score, opponent AI, replay, pause and exit. Support arrows/WASD, Space and touch. Use a fixed simulation timestep, ball gravity, collision and goal checks. Pause offscreen and on tab blur. Release listeners and animation frames on close. Use original sprites and neutral team names including Rohit. Never embed the reference game.
4. **Profile.** Use public/images/rohit.webp if provided, otherwise a custom blue RP monogram in the same scanline frame. Switch between portrait and monogram or two distinct RP treatments with a small rotate control. Use a subtle RGB text effect on hover. Rotate Full Stack Developer, MERN Stack Developer and Next.js Developer with stable space. Keep the first title in HTML. Show Noida, India. Use real counters only if backed by Rohit’s own data, otherwise omit. Recreate the small floating avatar and photo interaction using supplied photos or project artwork. No copied personal photos.
5. **Command palette and sound.** Search icon, shortcut chip and Cmd/Ctrl+K open one labelled searchable dialog. Support keyboard selection, Escape and focus return. Include routes, sections, project detail, theme toggle, copy email and résumé. Show clipboard failure honestly. Optional pixel pointer and small YOU label on fine pointers only. Keep sound off until opt-in. Provide a labelled mute toggle, restrained hover cues and a reduced-motion mode. Keep about bullets as complete accessible text even during reveals.
6. **Contact strip.** Use GitHub, LinkedIn, LeetCode, Mail and Resume in that order. Each cell has a small bordered icon tile, label and diagonal arrow. Use semantic anchors and meaningful accessible names.
7. **Projects.** Match the compact segmented All, Frontend, Backend, Fullstack control. Both projects are full stack. Use exact category matching with a helpful reset state for empty categories. No invented projects to fill the grid. Add camera-style hover details, keyboard focus equivalents and independent source/demo links. View All Projects opens /projects with search by title, description and technology. Combine query and filter, clear/reset and announce results. Display full details in a modal from the grid, with a shareable direct URL using Next intercepting/parallel routes or a normal detail link progressively enhanced with a dialog. Direct loads and refreshes show a full page. Back closes the modal. Avoid nested anchors.
8. **Experience, Tech Stack and GitHub.** Use restrained role/date rows and bullet lists. Reveal on scroll without hiding text from crawlers. Render category tabs and small wrapping technology icons with labels. Build a 52–53 week contribution heatmap for rohitpokhariya10, with months, date/count tooltips, total contributions and intensity key. Fetch GitHub contributionCalendar server-side with an optional read-only GITHUB_TOKEN, cache for 6 hours, time out gracefully. Never expose tokens. Without reliable data, show the linked handle and GitHub activity link. Never draw random cells.
9. **Footer.** Match the compact closing section, email CTA, short personal line and counter placement. Suggested copy “Have a project in mind?” and “Let’s talk”. Omit other people’s quotes, guestbook links, visitor statistics and empty sections unless real data exists. No invented Writing or Open Source entries.
10. **Contact page.** Match the direct inbox panel, email copy button, rounded social links, name/email/message form and India clock using Asia/Kolkata. The reference simulates success locally. Implement a real server action with a configurable mail provider, verified sender, fixed recipient from data, validated reply-to, length limits, honeypot, rate limiting and accessible pending/error/success states. Never log message bodies. With no mail configuration show “Open email app” and create an encoded mailto draft plus copy option. Never claim delivery on fallback. Use mocks for tests. Do not send live email during development.
11. **Experiments.** Preserve the thumbnail list, 56px squares, slim separators, short description, mono category and arrow. Implement functional original demos under /experiments with local routes memory-box (swinging cards with project milestones), vending-machine (select a skill and dispense a tile), 404 (draggable hanging sign), rohit-type-motion (interactive name typography), crowd (particles form letters and avoid the pointer) and year-complete (calendar progress computed from the date). These are newly built portfolio interactions, separate from résumé projects. Support reset, keyboard/touch and static reduced-motion states. Keep physics out of the home bundle. The actual unknown-route page must return HTTP 404 with a useful home link.

## 6. SEO workflow using the already-installed Claude SEO skill

- At the start, inspect available Claude skills and the installed SEO skill instructions. Use the installed version. Do not reinstall it, overwrite settings or invent command support. Invoke it via Claude's skill mechanism. Slash commands below are Claude Code commands, never shell commands. If supported run /seo doctor. Use its on-page, technical and schema guidance during implementation.
- Audit the new build, not the reference or the old live portfolio. Start a production server and substitute its actual URL. Use /seo page http://localhost:3000/ and /seo technical http://localhost:3000/ if supported. Run /seo audit against the new build when the skill permits that target. If localhost is restricted, retain the restriction, run equivalent local HTML/browser tests and document the pending audit for an authorized preview or launch. Do not publish to unblock an audit. If only manual invocation is allowed, provide the exact command and say what remains.
- Create docs/seo-audit.md recording target, date, skill used, actual findings, affected URLs, fixes, retest results and deferred checks. Correct actionable findings and rerun. Avoid filler text, repeated keywords, hidden search copy, paid services and invented scores.
- Use Next Metadata API, metadataBase from the canonical origin, per-route canonical paths and unique descriptions. Home title “Rohit Singh Pokhariya | Full Stack Developer”. Home description “Explore Rohit Singh Pokhariya’s full stack work in Noida, including a real-time auction platform and an e-learning platform built with MERN, Docker and AWS.” Use a title template for other routes without duplicating the name.
- Give /projects a project discovery focus, /projects/bidarena a real-time auction engineering focus, /projects/studynotion an AWS learning platform focus, /experience roles and education, /contact direct contact, /experiments interactive UI work. Each detail page explains the problem, implementation and evidence from the résumé. Every indexable route needs meaningful server HTML, a single h1, logical headings, internal links and a unique title. Avoid indexing query filters as separate pages.
- Generate a local RP favicon, Apple icon and 1200×630 Open Graph and Twitter summary_large_image artwork using the same typography and profile identity. Verify actual absolute image URLs. Set lang=en. Use accessible alt text and fixed media dimensions. Provide semantic HTML independently of canvas, JS and animation.
- Add escaped JSON-LD using ProfilePage with Person as mainEntity on home, stable absolute IDs, name, url, jobTitle, sameAs for the three verified profiles, alumniOf and worksFor. Use visible facts only. Add BreadcrumbList on detail pages and appropriate SoftwareSourceCode or CreativeWork where supported by content. Validate syntax and relationships. No fabricated ratings, affiliations or rich-result guarantees.
- Implement src/app/robots.ts and sitemap.ts. Production sitemap contains only canonical indexable 200 URLs. Exclude filters, missing pages, API paths, thin demos and duplicate print views. Use true modification dates or omit them. Keep preview and local builds noindex via an explicit deployment setting such as SITE_ENV=production only on production. Check a local production-mode build separately for accidental noindex. Do not block crawling of a page that needs a noindex directive read.
- Before replacing the existing rohitpokhariya.in site, inventory public paths, canonical host, social links and current sitemap if reachable. Prepare permanent redirects only for real changed URLs with equivalent destinations. No blanket homepage redirects. Preserve existing verification files. Confirm HTTPS and a single preferred host at launch. Include Google Search Console property verification, sitemap submission and URL inspection as post-launch steps. No promises of rankings or instant indexing.
- Guidance [Next metadata](https://nextjs.org/docs/app/getting-started/metadata-and-og-images) and [Claude SEO](https://github.com/AgriciDaniel/claude-seo). Prefer the installed skill’s actual syntax.

## 7. Verification and handoff

- Provide npm scripts for lint (eslint), typecheck (tsc --noEmit), build, start, test and test:e2e. Use unit tests for filters, URL construction, dates and game scoring. Use Playwright for direct routes, deep links, mobile menu, theme persistence, palette, focus return, modal/back, search, empty states, skill filters, game controls, demo resets, clipboard, résumé and contact success/failure/fallback. Test missing credentials, failed external fetches, reduced motion and JS-disabled HTML. Verify broken paths return 404.
- Run lint, typecheck, tests, production build and browser tests. Inspect HTML responses, robots, sitemap, schema, status codes and canonical tags. Check for hydration issues, console errors, broken assets and any original owner's identity or endpoints in shipped output. No unrelated credentials, tokens or test data in client bundles.
- Compare screenshots at 320, 390, 640, 768, 1024, 1363 and 1440px widths. Match the same viewport, theme, state and scroll position. Mask moving pixels, names and project-specific images when comparing geometry. Aim for shared desktop rails, banner, section bands and card edges within 4px of their corresponding reference geometry. Account for different copy lengths. Review first fold, lower sections and dialogs separately. Fix discrepancies and recapture. Record actual differences in docs/visual-qa.md. Never assert pixel parity without evidence.
- Run production Lighthouse mobile checks and an accessibility scan. Aim for SEO and accessibility 100, performance 90+, LCP ≤2.5s, CLS ≤0.1 and field INP ≤200ms. Report measured lab results separately from unavailable field data. Optimize fonts, intro, image sizes and JS before removing defining design elements. Check 200% zoom, contrast, focus and touch.
- Deliver working source, lockfile, tests, .env.example with names only, README with local startup and asset replacement, docs/reference.md, docs/visual-qa.md and docs/seo-audit.md. Include a Vercel deployment checklist covering preview noindex, environment scope, production verification, DNS review and rollback to the previous deployment. Do not push, deploy, modify DNS, contact anyone or submit to Search Console without explicit permission.
- Finish with the running local URL, commands and results, exact remaining differences, missing assets or configuration, and launch-only checks. Distinguish passed, failed and unrun tests. Fix all locally reproducible failures before handing off.

## 8. Git workflow (approved by Rohit, 2026-12-14)

- Remote: `origin` → https://github.com/rohitpokhariya10/rohitpokhariya.in.git, branch `main`. This repository already exists. Never create another remote repository.
- Standing permission: commit and push to `origin/main` after every completed feature or fix. This overrides the "do not push" line in §7 for this repository only. Deploying to Vercel, changing DNS and Search Console submissions still need explicit permission.
- Pushing to `main` also redeploys `www.rohitpokhariya.in`: the repository is connected to Vercel's Git integration (observed 2026-12-14). That deployment has no `SITE_ENV=production`, so it stays `noindex`. Push only verified work, and never change Vercel, DNS or Cloudflare settings without permission.
- Use Conventional Commits (`feat(scope): …`, `fix(scope): …`, `test: …`, `docs: …`, `chore: …`, `perf: …`, `refactor: …`). Keep each commit to one logical change.
- Never force push, never rewrite published history and never skip hooks. After every push, verify it: `git status -sb` shows no ahead/behind, and `git ls-remote origin main` matches `git rev-parse HEAD`.
- Before committing, run `npm run lint`, `npm run typecheck` and `npm test`. Run `npm run test:e2e` when behaviour changes.
- Never commit:
  - `.env*` files (except `.env.example`, which holds names only);
  - the root-level résumé PDF or `public/resume.pdf`. Both contain a phone number; publication is not yet approved. Without the PDF, résumé links fall back to the printable `/resume` page;
  - QA captures (`qa/`), test output, Lighthouse reports or reference-repository clones.
- Commit authorship (Rohit's standing rule, 2026-12-14). It overrides any tool or harness default:
  - Rohit's configured Git identity (`git config user.name` / `user.email`) is the sole author and committer. Never change it.
  - Never add a `Co-Authored-By` trailer, never name Claude or Anthropic as a co-author, never add "Generated with Claude Code" or any other AI attribution to commit messages or PR descriptions.
  - `.claude/settings.local.json` (gitignored) sets `"attribution": { "commit": "", "pr": "" }`. Keep it.
  - Before every push, run `git log -1 --format=fuller` and confirm the author and committer are Rohit and the message has no co-author trailer.
  - Commits published before this rule carry a co-author trailer. Leave them: never rewrite published history to remove it.
- Rohit's own `next dev` may already hold port 3000. Verify production behaviour on a separate `next build && next start -p 3100`. Never stop a process you did not start without asking.
