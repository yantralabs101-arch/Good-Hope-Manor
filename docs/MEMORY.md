# 06 — Memory: Project State and Handoff Tracking

> **Project:** Good Hope Manor website · **Spec set:** v2.1 · **Last updated:** 2026-10-17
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
| Current phase | **Phase 1** — static Next.js MVP and QA |
| Spec version | v2.1 (six files) |
| Demo window | **October 9–10, 2026** |
| Phase 1 budget | 15–20 hours (set at kickoff, Sept 26) |
| Code status | **Seven-page revamp implemented**; lint, typecheck, and build pass; 8 axe and 11 end-to-end Playwright tests pass, including WCAG 2.2 tags; build warns when `NEXT_PUBLIC_SITE_URL` is unset; Home Lighthouse performance remains below target; production release still needs client confirmations |
| Repo | `yantralabs101-arch/Good-Hope-Manor` |
| Active branch | `PR/alpha-mvp-website-ad` (created from `PR/docs-assets`; no commit created) |
| Hosting | **Undecided** — Vercel vs Cloudflare Pages (OQ-09) |
| Domain | *(unknown — OQ-01)* |
| Form endpoint | *(not created — P0-05)* |
| Pinned versions | Node 22.19.0 (`.nvmrc`); Next.js 16.4.0; React 19.3.0; Tailwind CSS 4.3.3; TypeScript 5.9.3 |
| Last updated | 2026-10-17 |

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

- [x] Refined the shared visual system with pill buttons and navigation, a keyboard-contained mobile drawer, a brand-secondary hero panel and CTA band, and scoped dark-theme button inversion; kept the approved palette, typography, content, and images unchanged
- [x] Kickoff meeting (Sept 26)
- [x] Client information, brand positioning and page structure captured (Sept 27)
- [x] Architecture pivoted to Next.js + Tailwind (Oct 4)
- [x] Specification rewritten as **six separate markdown files**, v2.1 (Oct 4)
- [x] Design token contrast ratios computed and recorded (05-DESIGN §2.3)
- [x] Created `PR/alpha-mvp-website-ad` from `PR/docs-assets`
- [x] Implemented all seven static routes, shared accessible site chrome, content modules, metadata, sitemap and robots
- [x] Added contact-form validation/progressive enhancement, call fallback without an approved endpoint, and automated tests/CI
- [x] Replaced visible site placeholders with concise copy grounded in the project documents; no content/photo placeholder markers remain in the rendered routes
- [x] Added six metadata-stripped WebP derivatives from supplied, unwatermarked room photos; two visibly watermarked images are excluded
- [x] Added supplied-content service descriptions, family FAQs, real room photos, and an honest Google Maps search link instead of unprovided review text
- [x] Added three original, clearly disclosed conceptual activity illustrations; no illustration is presented as a real resident, facility photo, or confirmed activity
- [x] Updated display/body typography to Newsreader and Source Sans 3, drawing on the user-provided reference site's editorial style while retaining the documented brand palette
- [x] Lint, typecheck, static build and placeholder check pass; Playwright accessibility, navigation, form and image checks pass (16 tests)

### 3.2 In progress

- [ ] Lighthouse mobile performance remains inconsistent on Home: **92** and **94** on two runs; all other routes met the **≥ 95** target on the latest run (Services had scored 94 in the first run); Accessibility and SEO were **100** on all routes both times
- [ ] Manual keyboard, screen-reader and cross-browser review
- [ ] Confirm address/phone, supplied-image authenticity and usage rights, exact review text and official profile, privacy policy, hours, leadership details, regulatory wording, domain, and form endpoint before production

### 3.3 Immediate next action (Aditya)

1. Investigate and reduce the Home page's variable simulated mobile LCP/render delay; rerun `npm run lighthouse` and meet Performance ≥ 95 consistently on every route.
2. Finish manual accessibility/cross-browser checks and confirm the open client inputs in §4 before production release.

---

## 4. Blockers and open questions

### 4.1 Blockers

| ID | Blocker | Owner | Needed by | Status |
| --- | --- | --- | --- | --- |
| B-1 | Confirm supplied interior images are authentic and approved for use; obtain releases before any future resident imagery | Nintu → client | Oct 6 | Six supplied unwatermarked room images are displayed; two watermarked images excluded; image approval remains unconfirmed |
| B-2 | Final hosting choice (Vercel vs Cloudflare Pages) | Akhil | Oct 7 | Open |
| B-3 | Approved form endpoint not created | Aditya / Akhil | Oct 6 | Open; form uses call fallback |
| B-4 | Wireframe handoff/status | Reshma | Oct 5 (first), Oct 6 (rest) | Not confirmed; MVP follows DESIGN.md |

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
| CI-02 | Photography | Interior-room images supplied and optimized; authenticity/usage approval and other photo categories unconfirmed |
| CI-03 | Page copy | Fact-based page copy implemented; client-approved final wording still needed |
| CI-04 | Review text | Needed |
| CI-05 | Leadership info | Needed |
| CI-06 | Hours | Needed |
| CI-07 | NAP confirmation | Confirm |
| CI-08 | Privacy policy | Needed |
| CI-09 | Regulatory wording | Needed |
| CI-10 | Google Business URL | Needed |
| CI-11 | Photo releases | No resident photos are displayed; confirm releases before using any in future |
| CI-12 | Domain | Needed |

---

## 5. Decisions log (newest first)

| ID | Date | Decision | Reason | Owner |
| --- | --- | --- | --- | --- |
| D-010 | 2026-10-17 | Adopted pill-shaped actions and navigation, a right-side mobile drawer, and maroon hero/utility/CTA/footer surfaces with a subtle white breeze-block motif in the hero image area on desktop and reserved mobile hero space; retained existing blue for link and control accents; no colors, photos, or business copy were added | Apply the supplied interaction and layout direction while using only Good Hope Manor's approved palette and supplied images | Aditya |
| D-009 | 2026-10-10 | Adopted Newsreader headings and Source Sans 3 body text, and added original conceptual activity illustrations with an explicit disclosure; retained the documented brand palette and separated concepts from authentic supplied photography | Bring the user-approved reference site's editorial warmth into the site without implying unverified facility details or misrepresenting images | Aditya |
| D-008 | 2026-10-10 | Replaced visible placeholders with source-grounded copy, optimized supplied unwatermarked room photos, and a Google Maps search fallback; did not invent review text or an official profile URL | Show available client material while preserving factual accuracy and static export | Aditya |
| D-007 | 2026-10-10 | Implemented the Phase 1 MVP on `PR/alpha-mvp-website-ad`, branched from `PR/docs-assets`; client-dependent copy and photos remain explicit placeholders *(superseded by D-008)* | Do not invent care claims or publish unapproved imagery; keep static export and client-side content structure | Aditya |
| D-006 | 2026-10-04 | Reviews and galleries are **static grids**; no auto-advancing slider (`TestimonialSlider` replaced by `ReviewList`/`ReviewCard`) | Accessibility for screen-reader, cognitive and motor needs | Spec v2.1 |
| D-005 | 2026-10-04 | `brand-accent` is decorative only; error/success colours and two tints added (pending Reshma approval) | Computed contrast: accent on base is 2.51:1, white on accent 2.69:1 | Spec v2.1 |
| D-004 | 2026-10-04 | Phase 1 uses `output: 'export'` with `images.unoptimized: true`; no Server Actions/API routes/middleware | Static export limits; Phase 2 must drop export | Spec v2.1 |
| D-003 | 2026-10-04 | Spec delivered as **six separate markdown files** in the root `docs/` directory (earlier draft called itself a single "HTML master document") | Easier for IDE/agents to load, review and update individually | Aditya |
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
| 2026-10-17 | Aditya (with Copilot) | Refined shared buttons, desktop navigation and the mobile menu into pill controls; added a focus-contained right-side drawer with close-on-navigation and scroll locking; changed dark hero, utility, CTA and footer surfaces to approved maroon and added a subtle white breeze-block pattern in the hero image area on desktop and in reserved mobile hero space. Blue remains as a supporting text/control token. Added browser coverage for maroon surfaces, dark-theme CTA inversion, the motif at mobile and desktop widths, and reduced motion. `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:a11y` (8), and `npm run test:e2e` (12) pass. | `README.md`, `docs/PRD.md`, `docs/DESIGN.md`, `docs/MEMORY.md`, `src/app/globals.css`, `src/components/ui/{BreezeBlockPattern,Button,ButtonLink}.tsx`, `src/components/layout/{MainNav,MobileMenu,NavLinkList,SiteHeader,SiteFooter,StickyMobileBar}.tsx`, `src/components/sections/{CtaBand,HomeHero}.tsx`, `tests/navigation.spec.ts` | Review visual direction and resolve remaining client confirmations before production |
| 2026-10-15 | Aditya (with Copilot) | Removed repeated brand suffixes from page titles; added Open Graph/Twitter metadata and LocalBusiness JSON-LD from `site.ts` with empty URL omitted; added a build warning when `NEXT_PUBLIC_SITE_URL` is unset; added WCAG 2.2 axe tags; added in-flight form state and duplicate-submit protection; measured Contact at 375×667 and confirmed its phone link is below the first viewport, so a call-only sticky mobile action is now shown there. `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:a11y` (8), and `npm run test:e2e` (11) pass. | `src/app/layout.tsx`, `src/lib/metadata.ts`, `src/content/metadata.ts`, `src/content/form.ts`, `src/components/layout/StickyMobileBar.tsx`, `src/components/sections/ContactForm.tsx`, `next.config.ts`, `tests/a11y.spec.ts`, `tests/contact-form.spec.ts`, `tests/navigation.spec.ts`, `docs/MEMORY.md` | Set the verified production URL before release; continue open client confirmations and Lighthouse tuning |
| 2026-10-10 | Aditya (with Copilot) | Reworked family-facing copy and image descriptions, added three disclosed conceptual activity illustrations, and adopted Newsreader / Source Sans 3 typography based on the accessible Vercel reference; updated design, rules, README and test coverage. `npm run lint`, `npm run typecheck`, `npm run check:content`, `npm run build`, and all 16 Playwright tests pass. Two Lighthouse runs: Accessibility/SEO 100 on every route; Home Performance 92 and 94; all other routes passed ≥95 on the latest run (Services was 94 on the first). Fixed the test to check the actual disclosure text. | `README.md`, `docs/DESIGN.md`, `docs/MEMORY.md`, `docs/RULES.md`, `assets/illustrations/**`, `scripts/optimize-images.mjs`, `src/**`, `tests/navigation.spec.ts` | Tune variable Home mobile LCP; complete manual accessibility/cross-browser checks and resolve client confirmations |
| 2026-10-10 | Aditya (with Copilot) | Built the seven-route Next.js static MVP, shared accessible layout, form and fallback, content placeholders, CI/tests and helper scripts; Lighthouse preview now serves gzip. Lint/typecheck/build pass; prior Playwright runs passed (8 a11y, 6 e2e). Lighthouse: Accessibility/SEO 100; Performance Home 92, Contact 93, other routes 95–96. | Root project config, `src/**`, `tests/**`, `scripts/**`, `.github/workflows/ci.yml`, `README.md`, `AGENTS.md`, `docs/MEMORY.md` | Tune Home/Contact LCP and blocking time to meet ≥95; then finish manual QA and gather client inputs |
| 2026-10-04 | Aditya (with Claude) | Split the consolidated draft into six spec files (v2.1); verified colour contrast; logged corrections | `01-PRD.md`–`06-MEMORY.md` | Scaffold repo (§3.3) |
| 2026-10-04 | Team | Architecture moved to Next.js + Tailwind; primary colour set to `#8a1f2d`; first consolidated spec produced | Spec draft | Split into six files |
| 2026-09-27 | Nintu | Client information, brand positioning and page structure recorded in MoM doc | MoM doc | Draft specs |
| 2026-09-26 | Team | Kickoff meeting; Phase 1 scoped at 15–20 hours | — | Collect client inputs |

---

## 8. Build tracker (update as work lands)

### 8.1 Pages

| Route | Status | PR / commit | Notes |
| --- | --- | --- | --- |
| `/` Home | Implemented | | Source-grounded copy and supplied room photos; final approved copy/image use and performance tuning remain |
| `/about/` | Implemented | | No unsupported leadership claims; client-approved final copy still needed |
| `/services/` | Implemented | | Listed services and memory-support wording remain subject to client confirmation |
| `/life/` | Implemented | | Supplied living/dining room, bedroom and bathroom images; other categories are not pictured |
| `/families/` | Implemented | | Source-based family information and native FAQ disclosures |
| `/reviews/` | Implemented | | Links to a Google Maps search; verbatim reviews and official profile URL not supplied |
| `/contact/` | Implemented | | Displays specified contact details and map search; call fallback remains until endpoint is approved |
| 404 | Implemented | | |

### 8.2 Shared pieces

| Item | Status | Notes |
| --- | --- | --- |
| Repo scaffold + static export | Implemented | Next.js 16; output in `out/`; based on `PR/docs-assets` |
| Tokens + fonts + base styles | Implemented | Tailwind 4; Newsreader + Source Sans 3; brand palette retained |
| `src/content/` modules | Implemented | Source-grounded copy; no visible placeholder markers |
| UI primitives | Implemented | Buttons, containers, headings, form fields, responsive optimized photos |
| Layout (header, footer, breadcrumbs, sticky bar) | Implemented | Includes skip link and responsive navigation |
| CI (lint, typecheck, build, axe, Lighthouse) | Implemented | Lint/typecheck/build pass; Lighthouse performance gate currently fails |
| Contact form + tests | Implemented | Validation and no-endpoint call fallback; 6 e2e tests passed |
| Hosting + DNS + headers | Pending | Hosting/domain decision and deploy-specific security headers needed |

### 8.3 Quality gates (latest results)

| Gate | Latest result | Date |
| --- | --- | --- |
| Lighthouse Performance (mobile, gzip-enabled preview) | **FAIL**: Home 92 and 94 across two runs; Services 94 on first run then all other routes ≥95 on latest run (target ≥95 on all routes) | 2026-10-10 |
| Lighthouse Accessibility | **100 / 100** on all seven routes | 2026-10-10 |
| Lighthouse SEO | **100 / 100** on all seven routes | 2026-10-10 |
| Playwright (axe, navigation, form, images and content) | 19 tests passed (8 axe, 11 e2e; axe includes WCAG 2.2 tags) | 2026-10-15 |
| Lint / typecheck / static build | All pass; build warns `NEXT_PUBLIC_SITE_URL` is unset | 2026-10-15 |
| Manual keyboard pass | Not completed; automated skip-link/navigation coverage exists | — |
| Screen-reader pass | Not completed | — |
| Cross-browser matrix | Not completed | — |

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