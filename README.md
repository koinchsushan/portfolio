# Sushan Sunuwar, portfolio

The personal site of Sushan Sunuwar, a software engineer in London working across product, full-stack and AI features.

**Live:** [sushansunuwar.vercel.app](https://sushansunuwar.vercel.app/)

## The idea

Most of the work this site is about cannot be shown: it is private enterprise software. So each project is a small 3D machine you can operate. In a few seconds you do the thing the project did, which says more than a paragraph about it.

| Scene | What you do | What it stands for |
|---|---|---|
| Hero | Scatter the pieces and watch them tidy themselves | Making complex systems legible |
| Foundermatcha | Talk to an orb, send messages through a gate | AI onboarding, trust and safety |
| Viveka Health | Pull a lever and split one train into five | Micro-frontends replacing a release train |
| Proponent | Throw in a messy email, get a clean quote | Structured data from 10,000+ emails a day |
| Card puzzle | Solve the study's own puzzle, see where people put their cards | A psychology study with 845 trials |
| Skills | Throw a pile of blocks about | The CV's skills |

The scenes are illustrations, and say so. None of them copies a client's real product, and the Foundermatcha scene never hints at how the real system makes its decisions. The facts about each project are ordinary page text, so nobody has to play to read them.

## Pages

| Route | What it is |
|---|---|
| `/` | Hero, three project rooms, the card study, skills, journey, contact |
| `/work/[slug]` | A case study: its scene, then the problem, what was built and what changed |
| `/research` | Three studies, each with something to try |
| `/resume` | The CV as a PDF |
| `/api/contact` | Sends the contact form by email |

Every page draws its own share image. The site also serves `robots.txt` and `sitemap.xml`.

## Stack

- **Next.js 16** (App Router), **React 19**, **TypeScript** (strict)
- **Tailwind CSS v4** over CSS custom properties
- **three.js** with **React Three Fiber**, and **Rapier** physics for the skills pile
- **Lenis** for smooth scrolling
- **Zod** to validate the contact form, **Resend** to send it
- **Phosphor** icons, **Simple Icons** for technology marks
- **Vitest** and Testing Library, **Playwright** with axe

## How it is built

**Facts live in one place.** Everything the site claims is in [`src/content/`](src/content), taken from the CV or from a source named beside it. Components never state a name, date or figure themselves.

**Rules are separate from pictures.** What each scene does (whether a puzzle is solved, whether an email was thrown in, what the train says) is plain functions in [`src/lib/scenes/`](src/lib/scenes) with unit tests. The 3D acts out that state and never decides it.

**One stage for every scene.** [`SceneStage`](src/components/scenes/SceneStage.tsx) decides what each visitor gets:

| Visitor | Gets |
|---|---|
| Capable desktop | The full scene, with drag and throw |
| Phone or tablet | The same scene, lighter, with tap instead of throw. A swipe always scrolls the page |
| Motion turned off, or no 3D support | A picture of the finished scene, and the same working buttons |

It also loads each scene just before it is needed, pauses it when out of view, and falls back to the picture if anything fails. Three.js is never part of the first load.

**Accessible throughout.** Every scene has ordinary buttons and announces its result as text. The site targets WCAG 2.1 AA, and every page is scanned in a real browser.

**Design tokens.** Colours are in [`src/styles/tokens.css`](src/styles/tokens.css). Each project wears its company's own colours, read from its public site, and a `.room-*` class makes everything inside it readable. Headlines use Anybody, whose letters stretch from very narrow to very wide; everything else is Atkinson Hyperlegible Next.

## Running it locally

Requires Node.js (developed on v24) and npm.

```bash
npm install
```

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

### Environment

The site runs with no environment variables. Only sending the contact form needs them: copy `.env.local.example` to `.env.local` and fill it in.

| Variable | Purpose |
|---|---|
| `RESEND_API_KEY` | A [Resend](https://resend.com/api-keys) API key. Without it the form returns `503` and sends nothing. |
| `CONTACT_TO` | Where messages go. Defaults to the site owner's address. |

The contact route also limits messages by IP address, rejects anything sent faster than a person could type, and quietly drops submissions that fill a hidden field.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server on port 3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests |
| `npm run test:a11y` | Browser and accessibility tests, against a fresh production build |
| `node scripts/capture-stills.mjs` | Photograph the finished scenes again, after changing how one looks. Needs the dev server running |
| `node scripts/cut-nav-pieces.mjs` | Cut the navigation's little pieces out of the new hero picture |

The last two need a browser. Set `PLAYWRIGHT_CHANNEL=chrome` to use an installed Chrome instead of Playwright's own download. The share images use PNG copies of the same stills, in `src/assets/og`.

## What the tests protect

Beyond the usual, the suite holds some rules that are easy to break by accident:

- every figure on the site matches its source, and the study charts agree with the studies' own results
- no phone number appears anywhere, including inside the served PDF
- a guard scans the repository for confidential terms by hash, so the terms themselves never appear here
- no raw colours in components, and no em or en dashes in source files
- text and background colours meet WCAG AA contrast
- nothing overflows from 320 to 1440 pixels wide

## Data

- House price ratios: [Office for National Statistics](https://www.ons.gov.uk/peoplepopulationandcommunity/housing/bulletins/housingaffordabilityinenglandandwales/2024), Open Government Licence v3.0
- Card placements: totals from [CardsProblemAnalysis](https://github.com/koinchsushan/CardsProblemAnalysis), MIT
- Flight price results: [flight-price-dissertation](https://github.com/koinchsushan/flight-price-dissertation)

## Deployment

Hosted on [Vercel](https://vercel.com). Every push to `main` goes live automatically.

## Design documents

- [Working miniatures design](docs/superpowers/specs/2026-12-24-working-miniatures-design.md): the current design
- [Original design](docs/superpowers/specs/2026-09-07-portfolio-design.md): superseded, except for its confidentiality rules

> **For contributors and AI agents:** this project runs a newer Next.js than most training data describes. Read [`AGENTS.md`](AGENTS.md) first.
