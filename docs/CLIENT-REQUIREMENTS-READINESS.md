# Client Requirements — Website Readiness

**Assessment date:** 2026-11-22  
**Source reviewed:** Client-provided `Updated Good Hoep Manor website matters (Verified).docx`  
**Scope:** Current public website only. The previously discussed login and document portal are deferred and are not assessed here.

## Summary

**Readiness: Not ready for client-brief sign-off or production release.**

The current site has a working seven-page structure, and all 26 existing Playwright tests pass after upgrading Next.js to 16.4.6. Lint, typecheck, static build, accessibility, and placeholder checks also pass. However, several explicit client requests are not represented in the source: the Referral Partners page, the three supplied review quotes, the requested site-wide license disclosure and footer links, and client-provided contact details beyond the phone/address. The current public routes also do not include Privacy Policy or Accessibility pages. Client review is needed for regulatory wording, address formatting, review authorization, and image authenticity.

## Status definitions

- **PASS** — verified in the current repository or by a completed automated check.
- **FAIL** — a requested item is absent or conflicts with the brief and needs rework, content, or a new route.
- **MANUAL REVIEW** — requires client approval, visual inspection, source comparison, or regulatory review; it cannot be established from code alone.
- **BLOCKED / NOT RUN** — an automated check could not run or was not attempted.

## Automated checks performed

| Check | Result | Output / limitation |
|---|---|---|
| Next.js security update | **PASS** | With approval, updated the manifest and lockfile to Next.js 16.4.6. `npm ls next --depth=0` and `npx next --version` confirm 16.4.6. The prior installed package was 16.4.0 despite the manifest specifying 16.4.4. |
| `npm test` | **PASS** | 26 Playwright tests passed, including route accessibility, navigation, contact form, image loading, responsive behavior, and placeholder checks. |
| `npm run test:a11y` | **PASS** | 8 route-level axe tests passed, including the not-found page. |
| `npm run lint` | **PASS** | ESLint completed successfully after the upgrade. An earlier concurrent invocation had a transient `ENOENT` while enumerating `test-results`; the standalone rerun passed. |
| `npm run typecheck` | **PASS** | `tsc --noEmit` completed successfully. The pretypecheck image optimization script also completed. |
| `npm run build` | **PASS** | Next.js 16.4.6 compiled and generated a static export for the existing routes. The build warns that `NEXT_PUBLIC_SITE_URL` is unset, so canonical and absolute social metadata are omitted. |
| `npm run check:content` | **PASS** | “No content or photo placeholders found in src/content.” This checks placeholder markers only; it does not verify client accuracy or legal approval. |
| `npm audit --omit=dev --json` | **PASS** | No production dependency vulnerabilities were reported. |
| `npm audit --json` | **FAIL — follow-up needed** | 9 dependency findings remain in the full dependency tree: 8 moderate and 1 high, in development/transitive dependencies. The high finding is in `zod`; audit reports fixes available. No blanket audit fix was run as part of this focused task. |
| Runtime version | **MANUAL / FOLLOW-UP** | Verification ran on Node 22.18.0, while `.nvmrc` pins 22.19.0. npm also reported an engine warning because Lighthouse 13.5.0 requires Node `>=22.19`. Repeat checks on the pinned runtime when available. |

No client-specific automated test suite exists yet. The repository's current Playwright tests cover navigation, the contact form, images, responsive behavior, placeholders, and axe accessibility checks, but they do not assert the client brief's new content requirements.

## Client requirement assessment

| ID | Requirement checked | Status | Finding |
|---|---|---|---|
| CR-01 | Public site routes and navigation include Referral Partners | **FAIL** | Current navigation and app routes contain the existing seven pages; no Referral Partners route or navigation item was found. |
| CR-02 | Site-wide footer includes the requested content and links | **FAIL** | Current footer contains brand, address, phone, current navigation, and copyright. It does not contain the requested license wording, email, Privacy Policy, Accessibility, or AHCA consumer-information link. |
| CR-03 | Privacy Policy and Accessibility destinations work | **FAIL** | No corresponding public routes were found. The site has an empty `privacyPolicyUrl`, so the contact form's conditional privacy link is not rendered. Approved policy content and destinations are needed. |
| CR-04 | License disclosure uses “Assisted Living Facility License #8627” | **FAIL** | That exact disclosure was not found in `src/`. Add it only after client/regulatory reviewer confirmation. |
| CR-05 | Contact details include the client-supplied email and fax | **FAIL** | Current site content configuration includes a phone number and address, but no email or fax. The brief supplies `info@goodhopemanor.com` and `(954) 486-5335`; client should confirm these before publishing. |
| CR-06 | Address is consistent with the client brief | **MANUAL REVIEW** | The source configuration says “2251 NW 29th Court”; the client brief says “2251 NW 29th Ct.” Confirm the canonical display form and keep it consistent across the site. |
| CR-07 | Home page follows the requested content hierarchy | **FAIL** | Some broad themes are present, but the current copy does not implement the complete requested hierarchy, including table-service dining, nursing oversight/care coordination, and the license disclosure. |
| CR-08 | Dining is described as “table-service dining” | **FAIL** | No “table-service dining” wording was found in the current application source. Update relevant pages after copy approval. |
| CR-09 | Services and admissions remain appropriately qualified | **MANUAL REVIEW** | The client requires qualifications around individual needs, assessment, care plan, licensing, availability, outside-provider scope, and admission. A qualified client/regulatory reviewer should compare the final rendered copy against the brief; this report is not a legal compliance opinion. |
| CR-10 | No claims imply nursing-home, skilled-nursing, 24-hour nursing, or hospital-level care | **PASS (source scan only)** | No exact matches for those prohibited advertising phrases were found in `src/`. This is a limited text scan, not legal approval or a review of every rendered asset. |
| CR-11 | No unapproved “Memory Care” or “Dementia Care” marketing category | **MANUAL REVIEW** | The current site repeatedly uses “memory support.” The client cautions against Memory Care/Dementia Care designations and asks to verify authorization. Confirm the exact approved terminology before release. |
| CR-12 | Reviews page contains the three client-supplied review excerpts | **FAIL** | Current page links readers to Google Maps and does not display the three quotes in the brief. Add only after confirming exact text, attribution/date, and authorization to publish. |
| CR-13 | Referral Partners page uses the supplied relationship-focused copy | **FAIL** | The page is absent. The client's internal note against paid-referral/commission/incentive language should be respected; review final wording before publication. |
| CR-14 | Life/gallery images are authentic, permitted Good Hope Manor images; no AI or watermarked imagery | **MANUAL REVIEW** | Repository tests confirm images render, not that they are authentic or licensed. The current Life page includes conceptual illustrations according to its test coverage; inspect all rendered imagery against the client's requirement and replace anything not approved. |
| CR-15 | No prototype labels or internal production notes appear publicly | **PASS (source search only)** | Searches of application source found no “prototype” or “owner-review” wording. Recheck the rendered production build and hosting output before release. |
| CR-16 | Dignified, respectful tone and client-approved claims throughout pages | **MANUAL REVIEW** | Copy needs a page-by-page comparison with the full client brief and client approval, especially where the existing site uses different summaries or omits supplied material. |
| CR-17 | Existing interaction and accessibility behavior | **PASS (automated only)** | Existing Playwright coverage passed, including accessibility, navigation, form, and responsive assertions. Manual keyboard, screen-reader, and cross-browser checks were not performed in this assessment. |

## Required follow-up before sign-off

1. Resolve the remaining development dependency audit findings, especially the reported high `zod` finding, using a reviewed, compatible dependency update.
2. Confirm canonical address, phone, email, fax, review authorization, Privacy Policy and Accessibility content/URLs, and the official AHCA consumer-information destination.
3. Implement and test the Referral Partners route, requested footer content/links, exact license wording, approved service/dining content, and authorized reviews.
4. Have the client or qualified reviewer approve regulatory-sensitive wording and the final memory-support terminology.
5. Audit every public image for authenticity, publication permission, watermarks, and compliance with the client's direction to use genuine Good Hope Manor photographs.
6. Add Playwright assertions for the approved routes, footer links, required license disclosure, contact links, review content, and prohibited/unapproved copy; then rerun them against the built site.
7. Repeat the quality gates using Node.js 22.19.0 from `.nvmrc`; configure `NEXT_PUBLIC_SITE_URL` for release verification.

**Production decision:** Automated checks confirm the existing build and tests work, but that is not client acceptance. The missing requirements, unreviewed content/assets, development dependency audit findings, and runtime/domain configuration above need resolution or explicit sign-off.
