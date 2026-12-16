# Design System — The Line

Visual specification for quenginedev (December 2026 redesign, replacing Accra Signal Brutalism).
Tokens and components live in `assets/css/site.css`; the blog extends them in `assets/css/blog.css`.

Tokens are scoped to `.site-root`. The rental demo (`/work/rental/demo`, `layouts/rental.vue` and
`assets/css/rental.css`) uses the same tokens. Its case study at `/work/rental` embeds it in an iframe.
The previous system's stylesheet (`assets/css/portfolio.css`) was removed; it's in git history.

## Concept

Ernest builds software factories: tickets with acceptance criteria go to agent workers, a validation
contract checks them, a person reviews, and only then do they ship. The site is a factory floor.
The one memorable element is **the line** (`components/FactoryLine.vue`), a live conveyor in the hero
where tickets move through Intake, Build, Validate, Review, and Ship. Some fail validation and loop back.
Everything else stays quiet, ruled, and left-aligned.

## Color

| Token | Light (default) | Dark ("night shift") | Role |
|-------|-----------------|----------------------|------|
| `--floor` | `#E4E6DF` concrete | `#10121C` | Page background |
| `--plate` | `#F2F3EE` | `#181B28` | Raised surfaces (line floor, dropdown, code) |
| `--ink` | `#171A2C` indigo ink | `#E7E9F1` | Text, strong rules |
| `--steel` | `#555A6A` | `#9AA0B4` | Secondary text (≥4.5:1 on floor) |
| `--cobalt` | `#2638D6` machine paint | `#8391FF` | Primary action, links, shipped state |
| `--closer` | `#2638D6` | `#2B3DDB` | Full-bleed contact block, white text |
| `--pass` / `--fail` | `#0F7A48` / `#C2301D` | `#45CF8B` / `#FF7461` | Gate states only (line, checklists) |
| `--rule` / `--rule-strong` | ink at 14% / 34% | | Hairlines |

Pass and fail are semantic. Don't use them for decoration.

## Type

| Role | Face |
|------|------|
| Hero name only | Big Shoulders Stencil Display 800, uppercase, `clamp(4.5rem, 30vw, 15rem)` |
| Headings | Big Shoulders Display 700 to 800, sentence case, tight leading (0.9 to 1) |
| Body and UI | Hanken Grotesk 400 to 700, 17px base, 1.6 line height |

The stencil face is the one bold typographic move. Keep it for the name.
No all-caps tracked labels, no monospace costume, and no single accented word in a headline.

## Layout

- Max width 1320px, gutter `clamp(1.125rem, 4vw, 3rem)`, everything left-aligned.
- Sections (`.q-block`) are separated by a hairline. Each heading row is a 7/5 split: big heading left, lead right.
- Content is set in ruled lists, not cards: `.q-rows` (services), `.q-ledger` (experience), `.q-facts`,
  `.q-projects`, `.q-narrative`, `.q-checklist`, `.q-faq`. The list's top rule is ink and row dividers use `--rule`.
- The shared `SiteCloser` (cobalt contact block plus footer) ends every page that uses the default layout.

## Motion

- The line is the only ambient motion. It pauses when offscreen or the tab is hidden, has a visible
  Pause button (WCAG 2.2.2), and in `prefers-reduced-motion` renders a static frame that still shows every state.
- The first frame is deterministic, the same on server and client, so there's no hydration jump.
- Hover states are colour-only. There are no scroll reveals.

## Assets

- `public/favicon.svg`: the mark, a cobalt tile with a belt, a ticket, and a gate with a green lamp. It's also used in the nav.
- `public/og.png`: 1200×630 share image (name, pitch, line). It's rendered from HTML, so re-render it if the copy changes.
- `public/blog/cover-placeholder.svg`: fallback cover in the same palette.
- `/me.png`: illustrated avatar, used in the blog author block only.
- `public/rental/*.svg`: flat elevation drawings for the rental demo (house, apartment, shop, land, interior, street, yard).

## Retired

Scene3D, TechOrbit, FluidCanvas, ParticleReveal, ArchitecturePillars, HudNav, SectionReveal, and the
Lenis/perf composables were removed in the redesign. They're in git history if needed.
The `three` and `lenis` packages are now unused by the portfolio.
