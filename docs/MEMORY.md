# 06 — Memory: Project State and Handoff Tracking

> **Project:** Good Hope Manor website · **Spec set:** v1 · **Last updated:** 2026-10-04
>
> **Spec set:** [01 PRD](./PRD.md) · [02 Architecture](./ARCHITECTURE.md) · [03 Rules](./RULES.md) · [04 Phases](./PHASES.md) · [05 Design](./DESIGN.md) · [06 Memory](./MEMORY.md)

## 0. How to use this file

**This is the only spec file that changes every session.** Humans and AI agents **MUST** read it first and update it last (03-RULES R-AGENT-01, R-AGENT-07).

- Keep entries short and factual: what changed, what is true now, what comes next.
- Newest entries go at the **top** of each log.
- Never delete history; mark superseded items `(superseded by D-00X)`.
- If this file and reality disagree, fix this file.

---

## 1. Project snapshot

| Field | Value |
| --- | --- |
| Project | Good Hope Manor website |
| Client | Good Hope Manor — assisted living community, 2251 NW 29th Court, Oakland Park, FL 33311 · (954) 677-2900 *(confirm with client — CI-07)* |
| Brand line | "A Place to Call Home. Quality Care Without Compromise." |
| Current phase | **Phase 1** — static Next.js site |
| Spec version | v2.1 (six files) |
| Demo window | **October 9–10, 2026** |
| Phase 1 budget | 15–20 hours (set at kickoff, Sept 26) |
| Code status | **Not started** — repository not yet created |
| Repo | *(add URL when created)* |
| Hosting | **Undecided** — Vercel vs Cloudflare Pages (OQ-09) |
| Domain | *(unknown — OQ-01)* |
| Form endpoint | *(not created — P0-05)* |
| Pinned versions | *(fill after scaffold: Node, Next.js, React, Tailwind, TypeScript)* |
| Last updated | 2026-10-04 |

---

## 2. Team and roles

| Person | Role | Responsibility | Time zone (October) |
| --- | --- | --- | --- |
| **Reshma** | Design lead | Wireframes, visual design, design system, design review | New Zealand (NZDT, UTC+13) |
| **Aditya** | Developer and QA | Implementation, test cases, testing | India (IST, UTC+5:30) |
| **Akhil** | Hosting research | Hosting recommendation, setup guide, DNS handoff | India (IST, UTC+5:30) |
| **Nintu Biju** | Documentation and PM | Meeting minutes, spec files, tracking, client liaison | US Eastern (EDT, UTC−4 until Nov 1; then EST, UTC−5) |
| **Varghese MP** | Mentor | Guidance and strategic support | *(not recorded)* |

**Scheduling aid:** a call at **06:00 IST** is 13:30 in New Zealand and 20:30 the previous evening in US Eastern. That is the easiest three-way overlap.

---

## 3. Current state

### 3.1 Done

- [x] Kickoff meeting (Sept 26)
- [x] Client information, brand positioning and page structure captured (Sept 27)
- [x] Architecture pivoted to Next.js + Tailwind (Oct 4)
- [x] Specification rewritten as **six separate markdown files**, v2.1 (Oct 4)
- [x] Design token contrast ratios computed and recorded (05-DESIGN §2.3)

### 3.2 In progress

- [ ] *(nothing yet — first code task is below)*

### 3.3 Immediate next action (Aditya)

1. Create the repo and scaffold:
   ```bash
   npx create-next-app@latest good-hope-manor --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
   ```
   Accept defaults for any extra prompts; decline optional extras that are not in 02-ARCHITECTURE.
2. Check which Tailwind major version was installed (`npm ls tailwindcss`) and use the matching token block from 05-DESIGN §3.
3. Copy the six spec files (PRD.md, ARCHITECTURE.md, RULES.md, PHASES.md, DESIGN.md, MEMORY.md) to `docs/spec/`; add `AGENTS.md` (03-RULES §9).
4. Configure static export (02-ARCHITECTURE §3.1).
5. Build the folder structure from 02-ARCHITECTURE §5.1.
6. Start **T-1.1.2** onward (04-PHASES §3). Await Reshma's wireframes before assembling sections.
7. Ask Nintu to send the open-question list to the client (04-PHASES P0-07).

---

## 4. Blockers and open questions

### 4.1 Blockers

| ID | Blocker | Owner | Needed by | Status |
| --- | --- | --- | --- | --- |
| B-1 | Confirm authentic, high-resolution photos in root `assets/` meet CI-02 | Nintu → client | Oct 6 | Open |
| B-2 | Final hosting choice (Vercel vs Cloudflare Pages) | Akhil | Oct 7 | Open |
| B-3 | Form endpoint not created | Aditya / Akhil | Oct 6 | Open |
| B-4 | Wireframes from Reshma | Reshma | Oct 5 (first), Oct 6 (rest) | Open |

### 4.2 Open questions (full text in 01-PRD §11.3)

| ID | Question | Owner | Status |
| --- | --- | --- | --- |
| OQ-01 | Final production domain | Akhil / client | Open |
| OQ-02 | Memory support missing from Services list; exact wording | Nintu → client | Open |
| OQ-03 | Any licensing/regulatory footer disclosures | Nintu → client | Open |
| OQ-04 | Client privacy policy or add `/privacy/` route | Nintu → client | Open |
| OQ-05 | Permission/approach for displaying Google review text | Nintu → client | Open |
| OQ-06 | Resident photo releases on file | Nintu → client | Open |
| OQ-07 | Analytics wanted? | Nintu → client | Open |
| OQ-08 | Future languages | Nintu → client | Open |
| OQ-09 | Hosting platform | Akhil | Open |
| OQ-10 | Public email address to display | Nintu → client | Open |

### 4.3 Content still needed

Tracked in 01-PRD §9 (CI-01 – CI-12). Update statuses here when items arrive:

| ID | Item | Status |
| --- | --- | --- |
| CI-01 | Logo | Needed |
| CI-02 | Photography | Needed |
| CI-03 | Page copy | Needed |
| CI-04 | Review text | Needed |
| CI-05 | Leadership info | Needed |
| CI-06 | Hours | Needed |
| CI-07 | NAP confirmation | Confirm |
| CI-08 | Privacy policy | Needed |
| CI-09 | Regulatory wording | Needed |
| CI-10 | Google Business URL | Needed |
| CI-11 | Photo releases | Needed |
| CI-12 | Domain | Needed |

---

## 5. Decisions log (newest first)

| ID | Date | Decision | Reason | Owner |
| --- | --- | --- | --- | --- |
| D-006 | 2026-10-04 | Reviews and galleries are **static grids**; no auto-advancing slider (`TestimonialSlider` replaced by `ReviewList`/`ReviewCard`) | Accessibility for screen-reader, cognitive and motor needs | Spec v2.1 |
| D-005 | 2026-10-04 | `brand-accent` is decorative only; error/success colours and two tints added (pending Reshma approval) | Computed contrast: accent on base is 2.51:1, white on accent 2.69:1 | Spec v2.1 |
| D-004 | 2026-10-04 | Phase 1 uses `output: 'export'` with `images.unoptimized: true`; no Server Actions/API routes/middleware | Static export limits; Phase 2 must drop export | Spec v2.1 |
| D-003 | 2026-10-04 | Spec delivered as **six separate markdown files** in `docs/spec/` (earlier draft called itself a single "HTML master document") | Easier for IDE/agents to load, review and update individually | Aditya |
| D-002 | 2026-10-04 | Primary brand colour is `#8a1f2d` | Matches the core business-name colour requirement | Spec v2.0 |
| D-001 | 2026-10-04 | Move from Vanilla HTML/CSS/JS to **Next.js (App Router) + Tailwind** | Repo handoff to DNS/hosting company and Phase 2 growth path | Spec v2.0 |
| *(pending)* | — | Hosting: Vercel vs Cloudflare Pages | Awaiting Akhil's research (OQ-09) | Akhil |

---

## 6. Spec change log: v2.0 draft → v2.1

What was changed when the earlier consolidated draft was split, and why. Each item can be reverted by editing the named file.

| # | Change | File | Reason |
| --- | --- | --- | --- |
| 1 | Split into six files; removed "single HTML master document" wording | All | The draft contradicted itself (said markdown files, called itself HTML) |
| 2 | Added requirement IDs, MoSCoW priorities and measurable acceptance criteria | 01 | Makes the spec testable |
| 3 | Added contact-form field spec, validation and privacy rules | 01 | Draft said "form collecting basic lead info" only |
| 4 | Added content inventory, risks, open questions | 01, 06 | Several content gaps would otherwise have been filled by invention |
| 5 | Flagged: "memory support" in brand copy but absent from Services list | 01 | OQ-02 |
| 6 | Documented static-export limitations and Phase 2 impact | 02 | "No rewrite" in the draft was optimistic: removing static export is required |
| 7 | Added Tailwind v3/v4 note; tokens given in both forms | 02, 05 | Scaffold may not create `tailwind.config.ts` |
| 8 | `globals.css` moved to `src/app/`; added `src/content/`, `src/types/`, `tests/`, `scripts/` | 02 | Matches scaffold; enables content swap and automated gates |
| 9 | Hosting comparison with commercial-use caution | 02 | Free tiers can restrict commercial use; verify before choosing |
| 10 | Security headers set in host config | 02 | `next.config` headers don't apply to static export |
| 11 | Phase 2 "modular monolith first" recommendation | 02 | Five services + GSLB is heavy for one community site |
| 12 | Clarified 44px rule for inline links; added focus-outline, forced-colors, reduced-motion, no-carousel rules | 03 | Practical and testable |
| 13 | Added content rules (no invented content, verbatim reviews, photo consent, vocabulary) | 03 | Trust, privacy and regulatory risk |
| 14 | Added dependency allow/forbid table and dev-tooling allowlist | 03 | Draft banned libraries but allowed none of the test tooling it needs |
| 15 | Added `AGENTS.md` and AI protocol rules | 03 | Gets agents to read the specs and update memory |
| 16 | Day-by-day plan, task IDs, estimates, QA checklist, ranked cut list | 04 | Draft had sprint names only |
| 17 | Added Milestone 2.0 (decisions, compliance) before backend work | 04 | Key Phase 2 decisions are unresolved |
| 18 | Contrast matrix computed; accent restricted to decorative; tints and status colours added | 05 | Accent fails AA as text or border |
| 19 | `rounded-md` → `rounded-lg` for buttons | 05 | In Tailwind `rounded-md` is 6px; the spec said 8px |
| 20 | Font recommendation Merriweather + Inter, with criteria | 05 | Playfair's hairlines are hard to read for low vision |
| 21 | Time zones corrected for October (NZDT and EDT, not NZST/EST) | 06 | Daylight saving is in effect |

---

## 7. Progress and handoff log (newest first)

| Date | Who | What happened | Files touched | Next step |
| --- | --- | --- | --- | --- |
| 2026-10-04 | Aditya (with Claude) | Split the consolidated draft into six spec files (v2.1); verified colour contrast; logged corrections | `01-PRD.md`–`06-MEMORY.md` | Scaffold repo (§3.3) |
| 2026-10-04 | Team | Architecture moved to Next.js + Tailwind; primary colour set to `#8a1f2d`; first consolidated spec produced | Spec draft | Split into six files |
| 2026-09-27 | Nintu | Client information, brand positioning and page structure recorded in MoM doc | MoM doc | Draft specs |
| 2026-09-26 | Team | Kickoff meeting; Phase 1 scoped at 15–20 hours | — | Collect client inputs |

---

## 8. Build tracker (update as work lands)

### 8.1 Pages

| Route | Status | PR / commit | Notes |
| --- | --- | --- | --- |
| `/` Home | Not started | | |
| `/about/` | Not started | | |
| `/services/` | Not started | | |
| `/life/` | Not started | | |
| `/families/` | Not started | | |
| `/reviews/` | Not started | | |
| `/contact/` | Not started | | |
| 404 | Not started | | |

### 8.2 Shared pieces

| Item | Status | Notes |
| --- | --- | --- |
| Repo scaffold + static export | Not started | |
| Tokens + fonts + base styles | Not started | |
| `src/content/` modules | Not started | |
| UI primitives | Not started | |
| Layout (header, footer, breadcrumbs, sticky bar) | Not started | |
| CI (lint, typecheck, build, axe, Lighthouse) | Not started | |
| Contact form + tests | Not started | |
| Hosting + DNS + headers | Not started | |

### 8.3 Quality gates (latest results)

| Gate | Latest result | Date |
| --- | --- | --- |
| Lighthouse Performance (mobile) | — | — |
| Lighthouse Accessibility | — | — |
| axe serious/critical issues | — | — |
| Manual keyboard pass | — | — |
| Screen-reader pass | — | — |
| Cross-browser matrix | — | — |

---

## 9. Handoff template (copy to §7 at the end of every session)

```md
### Handoff — YYYY-MM-DD HH:MM IST — <name or agent>

**Goal of this session:**
**Requirement IDs touched:** FR-… / NFR-…

**Files created / modified / deleted:**
- path — what changed

**Complete:**
-

**Partially done (and exactly where I stopped):**
-

**Commands run and real results:**
- npm run lint → pass/fail
- npm run typecheck → pass/fail
- npm run build → pass/fail
- npm run test:a11y → pass/fail (n violations)

**Decisions made (add to §5):**
-

**New blockers / questions (add to §4):**
-

**Spec files that need editing (and why):**
-

**IMMEDIATE NEXT ACTION (one concrete step):**
```