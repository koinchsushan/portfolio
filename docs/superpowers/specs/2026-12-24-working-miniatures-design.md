# Working miniatures: portfolio redesign

**Date:** 2026-12-24
**Status:** Approved by Sushan, 2026-12-24. Stages 1 to 4 built.
**Replaces:** the visual system and page structure in `2026-09-07-portfolio-design.md`. That document's confidentiality rules still apply in full.

## 1. Intent

Sushan asked for up-to-date content, a new look with far more motion and 3D, a new portrait, and a fix for a site that is mostly text with diagrams nobody engages with.

The client work cannot be shown, because it is private enterprise software. So each project becomes a small 3D machine that the visitor operates. In a few seconds they do the thing the project did, which replaces the paragraph that used to explain it.

**It works if:**

1. A hiring manager knows what Sushan does, and at what level, within 15 seconds.
2. A visitor can operate any scene without instructions, and gets a result within 5 seconds.
3. The home page has 450 words or fewer (about 1,900 today).
4. The site is complete with a keyboard, a phone, or motion turned off.

**It fails if** it feels like a tech demo that hides the CV, if a scene could be mistaken for a client's real product, or if a recruiter has to play to find the facts.

**Not included:** a real AI or microphone feature, sound, a CMS, a blog, a dark mode, and any imitation of a client's real interface.

## 2. Approaches considered

| Approach | Trade-off |
|---|---|
| **A. Working miniatures (chosen by Sushan)** | Shows the engineering itself. Most design work per project. |
| B. One continuous Nepal to London flight | Most cinematic. Heaviest on phones, and shows less engineering. |
| C. Giant moving type | Fastest to build and load. Too little 3D for the brief. |

## 3. Home page

```
HERO           bright studio, loose pieces, giant stretching type
FOUNDERMATCHA  matcha room   voice orb and message gate
VIVEKA HEALTH  teal room     one train becomes five
PROPONENT      dark room     email in, quote out
RESEARCH       blue table    the real card puzzle, playable
SKILLS         studio        blocks to pick up and throw
JOURNEY        studio        portrait, short story, timeline
CONTACT        studio        form and links
```

Every project room uses the same layout: name, role and dates, **one sentence**, **one large figure**, the scene, and a link to the case study. These facts are ordinary page text, visible before anyone touches the scene.

### Hero
About 40 loose pieces (envelopes, cards, chat bubbles, train cars, blocks) drift in the studio. They lean away from the pointer. Within two seconds of loading they snap into a neat arrangement, and dragging or scrolling scatters them again. The headline stays "I make complex systems legible." The pieces are the same objects used in the rooms below, so the hero previews the page.

### Foundermatcha: the orb and the gate
- Tap a glowing orb and a scripted onboarding exchange plays as captions while the orb pulses.
- Choose one of three sample messages and send it. Two pass through the gate. The one that tries to move the chat elsewhere is stopped.
- **Figure:** 3,600+ users.
- **Sentence:** "I build AI onboarding, trust and safety, and billing for a founder-matching app, as one of four engineers."
- The gate is scripted. It must not show or hint at how the real detection works.

### Viveka Health: the train
- Pull a lever. One long train, stuck at a signal, uncouples into five modules that leave on their own tracks.
- Hold up any one module and the others keep running.
- **Figure:** 450,000+ users.
- **Sentence:** "I helped replace one shared release train with modules each squad could ship on its own."

### Proponent: the quote machine
- Pick a messy email and throw it into the machine, or press a button. Its details lift off the page and land in the fields of a clean quote card.
- Emails, companies and part numbers are plainly fictional.
- **Figure:** 10,000+ emails a day.
- **Sentence:** "I built the interface for a machine-learning system that turns emails into structured quotes."

### Research: the card puzzle
- The visitor plays the study's own puzzle: place three Kings and three Queens so that every row and column in use holds exactly one of each.
- A switch adds the blank hint cards. "Show me" plays a solution.
- Afterwards, a 3D heatmap rises from the table, showing where the study's participants placed their cards.
- **Figure:** 845 trials, 228 participants.
- **Sentence:** "I led the engineering, and co-authored the paper. Blank hint cards roughly doubled success."

**Evidence.** Checked against the public dataset on 2026-12-24. Trials with blank cards: 66 of 357 solved (18.5%). Without: 41 of 488 (8.4%). That is 2.2 times, which supports "roughly doubled". The puzzle rule was inferred from the data: in the two conditions without Jacks, all 63 wins with every card placed follow it, and none of the 209 losses with every card placed do. **Sushan to confirm the wording.** The heatmap uses combined counts only, never one person's trial.

### Skills
A pile of blocks, one per main technology, with real weight. Pick up, throw, or shake the pile. Selecting a block shows where it was used. The seven skill groups from the new CV sit beside it as a compact text list.

### Journey and contact
The new portrait, about 80 words of story, and a horizontal timeline from 2018 to now. Hovering or focusing on an entry expands it. The contact form keeps its current behaviour.

## 4. Case study and research pages

- Each case study opens with its scene at full width, then the problem, the decision, and the result in 250 words or fewer, then a short list of other work.
- The colour of the room fills the screen as the visitor moves from home to case study.
- On `/research`, the housing study gets a slider through 1997 to 2024 (3.5 to 7.7 times earnings). The slider shows only the published figures and does not fill in years we have no figure for. The flight price study gets a cost slider that changes the recommended model at 28 times.

## 5. Content rules

The new CV (18 December 2026) wins every conflict. Older achievements it leaves out appear only in case studies.

| Fact | Now | Becomes |
|---|---|---|
| Foundermatcha users | ~3,000 | 3,600+ (Sushan's choice; the company site showed 3,692, the CV says ~4,000) |
| Team and pace | Five engineers, two-week cycles | Four engineers, weekly cycles |
| Foundermatcha work | Chat, networking, email | Adds trust and safety, AI onboarding, AI testing, subscriptions, newsletters, scheduling |
| Research team | Three researchers, London Met | Five researchers, London Met and Sussex |
| Research dates | Sep 2025 to now | Sep 2025 to Sep 2026 |
| Paper | Co-authoring | Co-authored, under review (journal not named) |
| Skills | Ten groups | The new CV's seven groups |

- "Doubled connections" and "four chat systems into one" stay, in the Foundermatcha case study.
- The GitHub fork count is dropped, because it goes stale (the site says 3, GitHub says 4).
- Every figure must trace to a CV, or to a source already recorded in `src/content`.
- **Phone number:** the CV served by the site is a copy without it. Sushan's original file is not touched. The old PDF, with the number, stays in this public repository's git history. Removing it means rewriting that history, which is a separate decision for Sushan.

## 6. Look

A bright photo studio, taken from the new portrait: a pale wall and one shaft of window light. All scenes share that light direction.

**Changed on 2026-12-24 at Sushan's request:** each project now wears its company's own colours, read from their public sites. This replaces the "no brand colours" rule in the original spec. Logos, screenshots and product imagery are still not used.

| Name | Hex | Used for |
|---|---|---|
| Studio, Ink, Paper | `#E3E6EB` `#15171C` `#F4F6F9` | Background, text, cards |
| Matcha, Olive | `#79AB48` `#5B7148` | Foundermatcha, from foundermatcha.com |
| Teal, Navy | `#4FC4CE` `#293B48` | Viveka Health, from vivekahealth.com |
| Night, Lime | `#121C0C` `#96EA63` | Proponent, from Javra's site, javra.com |
| Airmail blue | `#2450E6` | The card study, links |
| Rail yellow, Table green, Coral | `#FFC62B` `#0F6B4B` `#FF6B5E` | The other studies, skills, small accents |

The train's carriages use the colours vivekahealth.com gives each product area. Fraud has none there, so it takes the one left over.

Text meets AA contrast (4.5:1) in every room, and a test checks it.

**Type.** Headlines use **Anybody**, whose letters can stretch from very narrow to very wide, so words can physically squeeze and expand. Everything else uses **Atkinson Hyperlegible Next**, designed for legibility, which suits the headline's claim. No monospace labels, no all-caps labels, no numbered sections.

**Objects.** Matte, slightly rounded, toy-like, with soft shadows. All are built in code, with no downloaded models.

**Portrait.** The supplied photo, cropped and resized only.

## 7. Motion

- **Hero:** one arrival, as described above. The current loading screen is removed.
- **Rooms:** the background colour changes as each room enters, and its headline stretches to fit the width.
- **Hover:** links and buttons stretch their letters, objects lift and tilt towards the pointer, and draggable things show a grab cursor.
- **Pages:** the room colour wipes across when moving between pages.
- **Scrolling:** smooth, and never locked. The current pinned sections are removed, so a recruiter can skim straight through.
- **Untouched scenes** play one short demonstration when first seen, then wait.

## 8. Devices and accessibility

| Visitor | Gets |
|---|---|
| Capable desktop | Full scenes, physics and shadows |
| Phone or tablet | Same scenes with fewer pieces, simpler shadows, and tap instead of throw. A swipe always scrolls the page |
| Motion turned off, or no 3D support | Still pictures of each finished scene, and working buttons that step between states |

- Every scene also has ordinary buttons, and announces its result as text.
- WCAG 2.1 AA, checked on every page.

**Performance targets:** the home page downloads no more JavaScript up front than it does today. 3D code loads after the page is readable. Only scenes near the screen run. 60 frames a second on a recent laptop, at least 30 on a mid-range phone.

## 9. How it gets built

Builder's calls, on the existing stack (Next.js, React Three Fiber, GSAP, Lenis, Tailwind):

- One new library, `@react-three/rapier`, for the physics. It is used only by the skills pile and loads only near it.
- Each scene is its own component behind one shared shell, which handles device level, loading, pausing, buttons and the still version.
- Facts stay in `src/content`. Puzzle and scene logic lives in plain functions with unit tests.
- Existing tests are updated where they encode the old look or old facts. The confidentiality, contact form and accessibility tests stay.
- Removed once replaced: the line diagrams, loading screen, pinned stories, old hero field and old stack object.

**Order**

1. New look, updated content, **hero and Proponent**. Stop for Sushan to try it.
2. Foundermatcha, Viveka and the card puzzle.
3. Skills, journey, contact, portrait, CV copy.
4. Case studies, research page, share images, README.
5. Full check on desktop, phone and reduced motion.

Work happens on a branch, `redesign/working-miniatures`. Pushing to `main` publishes the live site automatically, so nothing reaches `main` until Sushan says so.

## 10. To confirm

1. The card puzzle's rule, as worded in section 3.
