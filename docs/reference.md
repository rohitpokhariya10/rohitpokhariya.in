# Reference inspection — harshitr.me / Hrst-Portfolio

Inspected 2026-12-13. Evidence only. No reference code, media, fonts, sounds, copy, endpoints or identity is shipped.

- **Live site**: https://www.harshitr.me/, rendered in Google Chrome via Playwright 1.66 (`channel: "chrome"`), viewports 1363×936 and 390×844, light and dark `prefers-color-scheme`.
- **Repository**: https://github.com/harshit403-pixel/Hrst-Portfolio, shallow clone at commit `515d30994ed139b1386052ddb37bde05421d8ec1` (2026-11-27). It was cloned into a temporary scratch directory outside the app and read only. None of its scripts were run, and it has no root `LICENSE`.
- **Captures**: these are in `qa/reference/`, which is gitignored and outside `public/`. They cover `intro-*` (blueprint frames at 400/1200/2200/3200/3900 ms), `fold-*`, `full-*`, `state-*` (palette, card hover, project modal, football modal, mobile menu) and `settled_*` (secondary routes reached through in-app navigation).

## Differences between the repo and the live UI

Where the two disagree, the live UI wins.

- The live home page has no `OpenSource` or `Writing` sections, although the repo mounts both. The live order is Hero → About → Contact → Projects → Experience → Tech Stack → GitHub Activity → footer.
- The live site is a SPA. Unknown paths such as `/nope-404` return **HTTP 200** and show the hanging-sign 404. Our build must return a real 404.
- The live site replays the preloader on every full load because `oncePerSession` is false. Our brief limits it to once per session.

## Geometry (1363×936, settled)

| Element | Measured |
| --- | --- |
| Shell column | x302–1062 (760 px wide incl. 1 px dashed borders), inner gutter 32 px (`sm:px-8`) → usable 694 px |
| Header | fixed, 61 px visible + 64 px spacer; brand "Harshit" Instrument Serif 20 px at x335,y16 (54×28); links 13 px, gap 20 px, at y20; two 28 px outlined circle buttons at x953/x1001 |
| Header scrolled | after `scrollY > 10` header becomes a floating 763 px box, `mt-2`, border, blur, `shadow-2xl` |
| Banner | y64–240 (176 px, `h-44`; mobile `h-36` = 144 px), canvas inset 1 px border; "PLAY ME" button bottom-right mono 11 px uppercase, `bg-black/70`, `border-white/30` |
| Identity | y240–371 (131 px). 80 px avatar `rounded-xl`, 20 px gap, h1 Instrument Serif 38/38 px, letter-spacing −0.95 px (`tracking-tight`), RGB text-shadow (−1.5 px cyan / +1.5 px orange). Role mono 13 px in a 20 px-high clip, rotating every 3.2 s. Meta mono 11 px soft. ⌘K chip right side |
| Section band | 58 px total (56 inner + 2 borders); title Instrument Serif 24/32 px; outer gutters `repeating-linear-gradient(315deg, stripe 0 1px, transparent 1px 7px)`; 3×3 px squares at 40 % opacity on rail intersections |
| First fold | About band y371, Contact band y658, Projects band y784, cards y866 |
| Contact strip | 5 equal cells (152×68) desktop; mobile 2 columns, 5th cell in the third row |
| Cards | 339×417, x335 / x690 (16 px gap), `p-5`, `rounded-xl`, `shadow-sm`, hover `-translate-y-1` + `shadow-md`; preview 297×192 (`h-48`) with stripes, angled screenshot (`w-72 h-40`, offset −48/−20 px) that slides in on hover; REC / ISO 400 camera reticles on hover |
| Side index | `xl` only, fixed `top-[24vh] left-[calc(50%+400px)]` → x1082; 40 px wide, expands to 170 px on hover; 6 icon rows 32 px high, 2 px gap; "On this page" mono 10 px header |
| Doc height | 3826 px (desktop), 5579 px (390) |

### Mobile (390×844)

- Header 64 px. Brand at x25. Three 32 px circle buttons (search, theme, menu) at x245/289/333.
- Banner y64–208 (144 px).
- Identity is stacked and centred, 277 px tall. h1 30 px with −0.75 px tracking. The ⌘K chip sits under the meta line.
- Bands start at y485 (About) and y867 (Contact).
- Cards are 340 px wide in a single column.
- Mobile menu: a drawer below the header with Instrument Serif 18 px links, dashed separators, a dot on the active link and `shadow-lg`. The menu button swaps to an X.

## Typography and colour

These match the brief exactly.

- Instrument Serif is used for the wordmark, name, section titles and h3 headings in pages.
- Amiamie (body) is self-hosted in the reference without a licence file. **Our build uses Inter** because we could not confirm an Amiamie licence. Glyphs are slightly narrower, so line breaks in About differ.
- JetBrains Mono is used for role, meta, chips, dates and hints.
- Body text is 14.5 px with line-height 1.625 (23.56 px). Colour is muted: #52525b light, #a1a1aa dark.
- The `--line` token is `rgba(0,0,0,.10)` in light and `rgba(255,255,255,.10)` in dark. `--stripe` is .055 and `--hover` is .04 (light) / .05 (dark).

## Behaviour

- **Theme**: the reference stores it in `localStorage("theme")` and defaults to `prefers-color-scheme`. Toggling runs a View Transition `circle(0 → 150vmax)` clip from the button centre over 1.2 s with `cubic-bezier(.22,1,.36,1)`. The brief overrides the default: light on the first visit.
- **Blueprint preloader** (`Preloader.tsx`):
  - The page is already mounted underneath. The preloader walks the DOM, measures visible elements and draws labelled wireframes at the same rects: BANNER/AVATAR/ICON media with an X cross, TITLE/H2/COPY nn text with 135° hatch, dashed BTN/CARD outlines.
  - It shows dashed column guides at the widest element, a 96/24 px fine grid on `#0a0a0a`, and the notes "sheet 01 · … · setting out" and "issue 01 · NNNpx column".
  - Progress is eased over 3.6 s and capped at 92 % until `load`. Boxes draw in by 76 %. At 90 % the wireframes become ghost copy in each element's real font.
  - It holds for 350 ms, then a 1.05 s `clip-path inset(0→100% 0 0 0)` sheet wipe runs downwards with a glowing edge line.
  - Scroll keys and wheel input are swallowed while it runs. It is hidden under reduced motion.
- **Football banner**:
  - A canvas pixel stadium (stands crowd, LED hoardings, goals, field lines, scoreboard) runs a bot-vs-bot demo at a fixed 60 Hz step. It pauses when offscreen or the tab is hidden.
  - "Play me" opens a dark modal: title strip "FOOTBALL · FIRST TO 3 WINS", a kickoff card "YOU vs HARSHIT · FIRST TO 3 GOALS WINS · KICK OFF · PRESS SPACE / ENTER", and a key legend `← → / A D MOVE · ↑ / W JUMP · SPACE / X KICK`.
  - Engine constants: player 10×20, ball radius 4, gravity 0.34 for players and 0.17 for the ball, run 1.5, jump −5.1, kick 5.2, first to 3.
- **Command palette**: centred at 15 vh, `max-w-lg`, `rounded-2xl`, dark neutral surface. Results are grouped (navigation, projects, actions). Arrow keys and Enter work, plus an ESC chip and a footer hint row. Cmd/Ctrl+K toggles it.
- **About**: each letter lifts on hover in a Gaussian wave (10 px max, spread 3) with a spring. An optional pop sound has a mute toggle in the top-right corner. Bullets reveal on scroll.
- **Projects**: a segmented control (All/Frontend/Backend/Fullstack) with an active `bg-fg text-bg` pill, 11 px text. "View All Projects" is a chip button. The modal is `max-w-4xl`, `rounded-xl`, with a header crumb "PROJECT / 2026 / FEATURED", an image band, category chips, a 30–36 px title, Live Demo (solid) and Source (outline) buttons, then an About/Tech Stack two-column grid with a 260 px aside, and a footer.
- **Experience**: role · company in 15.5 px semibold, period in 11 px mono, bullets in 13.5 px, `hover:bg-[var(--hover)]` rows.
- **Tech Stack**: a wrapping category tab bar with a sliding pill (spring) and 14 px icons. Skills are mono 12 px chips with a 16 px logo, blur-in stagger, and a hover inversion.
- **GitHub**: 53×7 grid of 10 px cells with 3 px gap. Opacity steps are .07/.25/.45/.7/1 of `--fg`. Month row on top, total and a Less→More key below. The reference falls back to **pseudo-random cells** when the API fails. We will not do this.
- **Footer**: GapBand 48 px, "Scrolled Too Far" band, a centred line and a solid "Let's Talk" button, a thumbprint link to a third-party site, a rotating quotes band and a visitor counter. Our build keeps the closing band and CTA. It drops the quotes, the thumbprint service and the counter, because we have no real data for them.
- **Contact page**:
  - A "Contact" band, then a "Direct Inbox" serif 24 px heading, an email pill with mail tile and copy button, and rounded social pills.
  - Below, a bordered "Send a Message" panel with mono 10 px uppercase labels, `bg-chip` inputs and a full-width solid submit button.
  - The reference fakes success locally. The live clock is in the repo but not shown on the live page.
- **Experiments**: a band with an aside "SIDE PROJECTS / PLAYGROUND", the intro line, then rows with a 56 px thumbnail, a 15 px title, a 13 px description, a mono 10 px category and an arrow. Rows are `min-h-[64px]` with `divide-y`. The demo routes render without the shell.
- **Decor**:
  - a floating avatar with message bubbles in the gutters (md+)
  - a hanging neon "HIRE ME" on a verlet rope
  - a blue photo folder linking to memories
  - a pixel cursor trail and a "YOU" label cursor on fine pointers
  - a bottom viewport blur strip
- **Sound**: hover/click cues through Web Audio, off until the user opts in.

## Decisions for the original build

- Same shell, tokens, geometry and states, written as original Next.js App Router code with server components and small client islands. No motion library: CSS transitions and keyframes plus small rAF hooks.
- **Banner**: an original pixel stadium and game with our own sprites. Teams are "VISITOR" and "ROHIT". Hoardings read "ROHIT · FULL STACK".
- **Profile**: no photo was supplied, so the avatar is two RP monogram treatments (blue pixel RP and outlined serif RP) in the scanline frame. There is no view counter.
- **Floating decor**: floating RP avatar bubbles and a project-artwork folder (opening /experiments/memory-box), `xl` and up only. The "HIRE ME" sign is omitted because it reads as an availability claim the brief forbids.
- **Footer**: closing band "Have a project in mind?" with a "Let's talk" CTA and a short line. No quotes, thumbprint or counter.
