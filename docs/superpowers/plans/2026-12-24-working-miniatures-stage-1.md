# Working Miniatures, Stage 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** The new look, updated content, the hero scene and the Proponent quote machine, ready for Sushan to try locally.

**Architecture:** Facts stay in `src/content`. Each scene is a lazily loaded React Three Fiber component inside one shared `SceneStage`, which decides device tier, when to load, when to pause, and when to show a still picture. Scene rules (puzzles, phases, layouts) are plain functions with unit tests. Later sections keep working in the new colours through the existing token names until their own stage replaces them.

**Tech Stack:** Next.js 16.3, React 19.2, three 0.185, @react-three/fiber 9, Tailwind 4, Vitest, Playwright with axe.

**Spec:** `docs/superpowers/specs/2026-12-24-working-miniatures-design.md`

## Global Constraints

- Palette: studio `#E3E6EB`, ink `#15171C`, paper `#F4F6F9`, coral `#FF6B5E`, rail yellow `#FFC62B`, airmail blue `#2450E6`, card-table green `#0F6B4B`. Hex values live only in `tokens.css`.
- Type: Anybody (headlines, width axis), Atkinson Hyperlegible Next (everything else). No monospace labels, all-caps labels or section numbers.
- No em or en dashes in `src`. No phone number anywhere. Confidentiality guard must pass.
- WCAG 2.1 AA. Every scene works with ordinary buttons and announces its result as text.
- Reduced motion or no WebGL: no canvas, a still picture, working buttons.
- A swipe that starts on a scene still scrolls the page.
- The home page's up-front JavaScript must not exceed the figure measured on `main`.
- Branch `redesign/working-miniatures`. Never push without Sushan's say-so.

## Review Focus

1. Pressing a second email while one is being processed: ignored, never two quotes at once. (Task 3)
2. Throwing an email away from the machine: it returns to the desk, nothing is processed. (Task 3)
3. Scrolling away mid-process and coming back: the scene resumes and finishes. (Task 5)
4. The WebGL context fails after detection said yes: the still picture appears, not a blank box. (Task 2)
5. A 320px wide phone: the headline does not overflow. (Task 6)

---

### Task 1: Look, type and content

**Files:** Modify `src/styles/tokens.css`, `src/app/globals.css`, `src/app/fonts.ts`, `src/app/layout.tsx`, `src/content/*.ts`, `src/components/layout/{Nav,Footer}.tsx`, `src/components/primitives/*`, `public/sushan.jpg`. Delete `Boot.tsx`, its test, `Position.tsx`. Tests: `tests/design/tokens.test.ts`, `tests/content/integrity.test.ts`, `tests/pages/render.test.tsx`.

**Produces:** `CaseStudy.room: { tone: 'coral' | 'yellow' | 'blue'; sentence: string; figure: Metric }`; CSS classes `.room-coral`, `.room-yellow`, `.room-blue`, `.room-green`.

- [x] Update tests first: the seven palette values, contrast of all five text pairs at 4.5:1 or better, `~4,000` present and `~3,000` absent, seven skill groups, "Nature" absent, every `room.sentence` present. Run, expect failures.
- [x] Repoint the old token names (`ground`, `panel`, `grid`, `label`, `bone`, `signal`) at the new palette so later sections follow.
- [x] Transcribe the new CV into the content files. Replace the portrait. Remove the boot screen.
- [x] Run `npm test`, expect pass. Commit.

### Task 2: SceneStage

**Files:** Create `src/components/scenes/SceneStage.tsx`, `src/components/scenes/StudioCanvas.tsx`, `src/lib/scenePalette.ts`. Modify `src/lib/useCapability.ts`. Test: `tests/scenes/stage.test.tsx`.

**Produces:**
- `useCapability(): { tier: CapabilityTier; ready: boolean }`
- `<SceneStage poster={string} alt={string} className?>{(ctx: { lite: boolean; paused: boolean; onFail(): void }) => ReactNode}</SceneStage>`
- `<StudioCanvas paused camera shadowArea onFail>`; `useActiveFrame(cb: (dt: number, state: RootState) => boolean)`, which keeps drawing while `cb` returns true
- `readScenePalette(): ScenePalette` with keys `studio ink paper coral yellow blue green`

- [x] Tests: static tier shows the poster and never calls children; `onFail` swaps to the poster. Implement. Run. Commit.

### Task 3: Scene rules

**Files:** Create `src/lib/scenes/quoteMachine.ts`, `src/lib/scenes/knoll.ts`, `src/content/sampleEmails.ts`. Test: `tests/scenes/rules.test.ts`.

**Produces:**
- `type QuotePhase = 'idle' | 'feeding' | 'reading' | 'filling' | 'done'`
- `quoteReducer(state: QuoteState, event: { type: 'feed'; email: number } | { type: 'advance' }): QuoteState`, `PHASE_MS: Record<QuotePhase, number>`
- `isThrownIn(release: { x; y; vx; vy }, hopper: { x; y }, radius: number): boolean`, true when the next 0.25s of flight passes within `radius` of the hopper
- `knollLayout(rows: PieceKind[][], width: number, rowGap?: number): Slot[]`, where no two footprints overlap

- [x] Tests: feeding while busy is ignored; feeding after `done` starts a new quote; a throw away from the slot is false; layout footprints never overlap; every sample email's fields appear in its own text. Implement. Run. Commit.

### Task 4: Hero

**Files:** Create `src/components/scenes/hero/{HeroScene,pieces,Headline}.tsx`. Rewrite `src/components/sections/Hero.tsx`. Delete old hero field files.

- [x] Headline is one `h1` with three justified lines, letters widening near the pointer. The accessible name is the plain sentence.
- [x] About 40 pieces (24 on lite), one instanced mesh per kind, loose for 0.9s then tidy. Pointer pushes them, dragging or the "Scatter" button loosens them, scrolling away loosens them.
- [x] Check in the browser. Commit.

### Task 5: Rooms and the quote machine

**Files:** Create `src/components/sections/ProjectRoom.tsx`, `src/components/scenes/quote/{QuoteScene,QuoteMachine,textures}.tsx`. Rewrite `src/components/sections/Work.tsx`. Delete `PinnedStory.tsx`, `ScrollPinDriver.tsx`.

- [x] Each room shows name, role, dates, sentence, figure and link as page text. Foundermatcha and Viveka hold their existing diagram on a paper panel until stage 2.
- [x] Quote machine: drag or press an email, phases follow `PHASE_MS`, details fly to the card, result announced in text. One demonstration plays when first seen and untouched.
- [x] Test: pressing an email button announces its quote in the static tier. Check in the browser. Commit.

### Task 6: Verify

- [x] Capture still pictures of both finished scenes to `public/scenes/`.
- [x] `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run test:a11y`, plus a no-overflow check at 320, 390, 768 and 1440 px, and up-front JavaScript against the `main` figure.
- [x] Review screenshots on desktop, phone and reduced motion. Fix in one batch. Commit.
