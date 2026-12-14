# Visual fidelity audit vs harshitr.me

| | |
| --- | --- |
| Date | 2026-12-14 |
| Ours | Production build of `main` served by `next start -p 3100` |
| Reference | https://www.harshitr.me/ (live, read-only) |
| Method | Playwright 1.66 Chromium. Light and dark themes set through `localStorage.theme`; our intro skipped through `sessionStorage`; reference given 5.5–6 s for its preloader. Each page was scrolled top to bottom to trigger reveals, then captured at the fold and full page. Geometry and type were read with `getBoundingClientRect` and `getComputedStyle`. Captures are in `qa/audit/` (gitignored) |
| Coverage | Home, /projects, /experience, /contact and /experiments at 1363 and 390 in both themes. Home also at 320, 640, 768, 1024 and 1440 (light). All six experiments at 1363 and 390 in both themes. Crowd formation timed at 2/4/6/9 s on both sites |

Earlier captures and the measured reference geometry are in `docs/reference.md`.

## Measured geometry (home, light)

Positions are `x,y,width,height` in CSS px. Ours and the reference are identical wherever a cell shows one value.

| Width | Header h | Name h1 | About band | Contact band | Projects band | Horizontal scroll |
| --- | --- | --- | --- | --- | --- | --- |
| 1363 | 61 | y264, 38/38 px (ours 271 wide, ref 261: different name) | 335,384 | 335,671 | 335,797 | none |
| 1440 | 61 | 473,264 | 373,384 | 373,671 | 373,797 | none |
| 1024 | 61 | 265,264 | 165,384 | 165,671 | 165,797 | none |
| 768 | 61 | 137,264 | 37,384 | 37,671 | 37,797 | none |
| 640 | 61 | 133,264 | 33,384 | ours 671 / ref 694 | ours 797 / ref 820 | none |
| 390 | 65 | y332, 30/30 px, centred | 25,498 | ours 927 / ref 880 | ours 1192 / ref 1144 | none |
| 320 | 65 | y332, 30/30 px | 25,498 | ours 974 / ref 950 | ours 1239 / ref 1214 | none |

- From 768 px up, every rail, band and title lands on the same pixel as the reference. The brief's tolerance is 4 px.
- At 320–640 px, the Contact and Projects bands shift by 23–47 px. The cause is the About copy: Rohit's three résumé bullets wrap to a different number of lines than the reference's three bullets. The band heights themselves match.
- Card titles at 1363 sit at x356 and x711, y1095, exactly where the reference's do. Cards are 339 px wide with a 16 px gap.
- Colours match exactly. Light: body `#fcfcfb`, text `#18181b`, muted `#52525b`. Dark: `#0f0e0e` / `#f5f5f4`.
- Type scale matches. Section titles are Instrument Serif 24/32; body is 14.5/23.56; card titles are 16/24 600; experience roles are 15.5/23.25 600; mono meta is 13 and 11 px. The rotating role line is 13 px `#52525b`, the same as the reference. It is fully visible in 44 of 48 samples, against 24 of 48 for the reference.

## Page-by-page

| Page | Result | Differences |
| --- | --- | --- |
| Home | Same section order, banner, identity block, bands, hatching, side rail, floating avatar, neon sign, memory folder, contact strip, cards and footer band in both themes | See "Intentional differences" |
| /projects | Same band, search field, segmented filter, divider and card grid | Ours adds a two-line intro paragraph above the search (server-rendered page copy for SEO), which moves the grid down 92 px (card titles at y549 vs y457). Two cards instead of seven |
| /experience | Same role rows, title/company line, mono dates and bullet style | Ours adds Education and Achievements below the roles (required by the brief). Companies are plain text where the reference links them with ↗, because no company URLs are in Rohit's data |
| /contact | Same Direct Inbox heading, email pill with copy button, social pills, message panel, mono labels and solid submit, at the same y positions (±1 px) | The band shows the Noida clock (brief). Pills list LeetCode instead of Twitter |
| /experiments | Same band with the "SIDE PROJECTS / PLAYGROUND" aside, 56 px thumbnails, slim separators, mono categories and arrows | The intro sentence wraps to two lines. Thumbnails are our own artwork |

## Experiments

| Experiment | Compared with | Result |
| --- | --- | --- |
| memory-box | `/experiments/memory-box` | Same board, strings, centre drop zone and caption style. It stays light in dark theme, as the reference does. The photos are generated placeholders, replaceable in `public/images/memories/` |
| vending-machine | `/experiments/vending-machine` | Same isometric line drawing, coin, keypad, tray and "Insert a coin" copy in both themes. Ours adds a "reset machine" pill |
| 404 | `/experiments/404` | Same hanging "SYSTEM ERROR" frame, Matter.js digits and blur-in drop at both widths and in both themes. Ours adds a Reset button |
| rohit-type-motion | `/experiments/harshit-type-motion` | Same top bar, giant serif name, sticker loader and the five mode chips (Lens, Pop, Wave, Sticker, Burst). Ours reads "Rohit Pokhariya" with its own stickers and adds a sound toggle |
| crowd | `/experiments/crowd` | Same walkers, white stage, shape pills and word input. Both sites show a formed smile by about 6 s; the reference forms it under its preloader. The red car follows the pointer and scatters walkers |
| year-complete | none | The reference has no such route (it shows its 404), so this one is ours alone |

### Crowd route check (the reported 404)

On port 3000 the route now loads directly, after a refresh, from the Experiments list, and through Back and Forward. It has 430 walkers, Smile, Angry and Sad each form, Scatter disperses them, a typed word (ROHIT) is spelled, the car appears on pointer movement, and there are no console errors. The earlier 404 came from a dev server that had been running since before the route folder was created. A production build always served the route, and the e2e suite covers it. The README now notes that a dev server should be restarted when a route added mid-session 404s.

## Fixed during this audit

- **Crowd header vs back pill.** Below 900 px the centred subtitle ran under the fixed "Experiments" pill, and at 320 px the title did too. The subtitle now starts below the pill under 900 px, and the whole header does under 360 px. A glyph-level overlap check is clear at 320, 390, 640, 768, 899, 1024 and 1363 for crowd, vending-machine, 404, year-complete and memory-box.
- **ISO 400.** The "ISO 400" label was still in the project-card hover frame. It has been removed, and an e2e test now guards against it coming back.
- **Above-the-fold reveal.** Text already in the first viewport (About on home, the roles on /experience) now appears at first paint instead of fading up after hydration. Below-the-fold reveals still fade in on scroll. On a first home visit this text sits under the blueprint intro either way. The change took mobile LCP from 4.2 s to 0.9 s.

## Intentional differences (from the brief)

- **Identity and content**: Rohit's name, copy, two projects, two roles, education and achievements. RP monogram avatars instead of a personal photo, and no view counter.
- **Body font**: Inter replaces Amiamie, whose licence could not be confirmed. Glyphs are slightly narrower, so line breaks differ.
- **Banner**: an original pixel stadium with "GUEST vs ROHIT" and "ROHIT · FULL STACK" hoardings.
- **Neon sign**: "SAY HI" instead of "HIRE ME", which would be an availability claim.
- **Contact strip**: GitHub, LinkedIn, LeetCode, Mail, Resume. Under 640 px the fifth cell spans the last row; the reference leaves it in one column.
- **Footer**: "Have a project in mind?" with "Let's talk". No quotes band, thumbprint link or visitor counter.
- **Behaviour**: unknown URLs return a real HTTP 404 (the reference returns 200). The blueprint intro plays once per session (the reference plays it on every load). The default theme is light on a first visit (the reference follows the system setting).
- **Lab routes**: they carry an "Experiments" back link (bottom-left on memory-box). The reference has none.

## Remaining differences (not fixed)

| Item | Where | Why it stays |
| --- | --- | --- |
| A memory-board photo caption ("bidarena live") can sit under the bottom-left back pill | /experiments/memory-box at 320–390 px | Photos are scattered, draggable items; moving one clears it. Low impact |
| Type Motion was still dealing stickers when captured at 3.5 s | /experiments/rohit-type-motion | Captured at a different moment from the reference (6 s); the intro length was not timed against the reference |
| Company names are not links | /experience | No verified company URLs in the data, and the brief forbids inventing them |
| Total page heights are lower (home 3362 vs 3826 px at 1363) | all | Fewer projects and no quotes or counter bands |

Not compared side by side in this pass: the command palette, the mobile menu, the project modal and the football modal against the reference. Earlier reference captures of those states are in `qa/reference/state-*`, and their behaviour is covered by the e2e suite (palette, menu, modal/back, game controls).
