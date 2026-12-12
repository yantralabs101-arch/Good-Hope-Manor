# Good Hope Manor Website Demo — Client Presentation Script

**Purpose:** Presenter-ready talk track for the six-slide website overview and a short live walkthrough of the current staging site.  
**Audience:** Good Hope Manor owner/manager and client reviewers  
**Suggested duration:** 25–30 minutes, including discussion  
**Presentation:** [`Good-Hope-Manor-Website-Overview-QA-Timeline.pptx`](../Good-Hope-Manor-Website-Overview-QA-Timeline.pptx)  
**Staging preview:** <https://definite-jumpy-ports.replit.app/>  
**Project status:** Phase 1 public site is implemented; client approvals and production/release checks remain. This is a review/demo, not a production-readiness certification.

---

## 1. Presenter preflight

### Before the meeting

1. Open the PowerPoint and the staging URL in separate windows. Test the staging URL and the pages you plan to show immediately before the call.
2. Keep a second browser tab on the Home page in case a route or the staging host is temporarily unavailable.
3. Use the site in this order during the walkthrough: Home → Care & Services → Life at Good Hope → Reviews → Contact → footer/legal links. The other routes are listed on slide 2 and can be opened if the client wants a closer review.
4. Have the current client brief and [`CLIENT-REQUIREMENTS-READINESS.md`](./CLIENT-REQUIREMENTS-READINESS.md) available for copy, contact, regulatory, and image-permission questions.
5. Have an action log ready. Record each decision, its owner, the evidence or wording needed, and an agreed due date; do not assign dates on the client's behalf.
6. Confirm who can approve care/licensing language, contact information, images/reviews, the domain, and the contact-form provider.

### Important deck correction

Slide 5 still says **“Choose production domain/host.”** The project memory now records that **Cloudflare Pages has been selected for Phase 1**. Deployment setup is pending, and the final domain is still undecided. Before presenting, either update that slide to say:

> **Configure the selected Cloudflare Pages deployment; confirm the final domain and `NEXT_PUBLIC_SITE_URL`.**

or use the verbal correction in the slide 5 talk track below. Do not tell the client that the hosting choice is still open.

### Keep these distinctions clear

- **Local automated checks:** The latest recorded project results are 35 Playwright tests and 11 axe accessibility checks passed, alongside lint, typecheck, static build, and content-placeholder checks. These are local-source/build results recorded on November 22, 2026; they were not rerun for this demo.
- **Staging smoke check:** On November 26, 2026, all 10 public routes returned HTTP 200 and had a main heading. The mobile menu's Escape/focus-return behavior, Home page visibility and no-overflow checks at 320, 390, 768, and 1440 px, and the Contact fallback links were checked.
- **Manual review:** Full gallery-image loading, screen-reader use, full keyboard review, cross-browser/real-device checks, regulatory approval, and photo/review permissions are not signed off.
- **Contact form:** The staging site shows a call-only fallback because an approved live form endpoint is not configured. Do not submit a real inquiry during the demo.
- **Production:** Cloudflare Pages is selected, but no deployment is recorded as completed. The Replit URL is the current preview; production domain, deployment configuration, and final release checks remain.
- **No portal yet:** Documents, login, role-based administration, and uploads were explicitly deferred from Phase 1. Do not imply those features exist.

---

## 2. Run of show

| Segment | Suggested time |
|---|---:|
| Welcome and purpose | 1–2 min |
| Slide 1 — Overview | 1 min |
| Slide 2 — Pages and live walkthrough | 6–8 min |
| Slide 3 — Acceptance and validation | 4 min |
| Slide 4 — Completed timeline | 2 min |
| Slide 5 — Completed and pending work | 4 min |
| Slide 6 — Test snapshot and handoff | 3 min |
| Decisions, questions, and next steps | 5–8 min |

If time is short, prioritize the live walkthrough, approval questions, and release blockers. Do not shorten the explanation of what is not yet verified.

---

## 3. Opening

**Say:**

> “Thank you for making time to review the website. Today I’ll show the current public-site build, explain what has been implemented against the requirements we received, and separate what we have tested from what still needs your review.
>
> “The current preview is at `definite-jumpy-ports.replit.app`. It is a staging preview, not the final production domain. We are looking for your feedback and approvals today; this meeting by itself does not mark the site as approved for production.
>
> “I’ll also cover the remaining release items and the future scope. In particular, the Documents page and staff login/upload portal we discussed are not part of this current build. We can plan those as a separate phase after the public-site release decisions are clear.”

**Set the meeting outcome:**

> “By the end, I’d like us to have a list of confirmed content decisions, outstanding approvals, technical choices, and owners for each next step. If anything needs more review, we’ll record it rather than guess.”

---

## 4. Slide-by-slide presenter script

### Slide 1 — Project overview

**On screen:** Brand, site positioning, preview address, and an owner-approved garden concept image.

**Say:**

> “This is the Phase 1 website: a mobile-first public information site intended to help families and prospective residents understand Good Hope Manor, find key information, and contact the team about a tour.
>
> “The design follows the warm, residential direction in the project brief: the documented ivory background, crimson primary actions, slate-blue links, and serif-led editorial typography. The image shown here is an approved concept illustration. It is not a photograph of Good Hope Manor residents or proof of a particular service or activity.
>
> “The site is currently a static export. That keeps the public site simple to host, but it also means there is no staff login, document database, or content-management portal in this phase.”

**Transition:**

> “I’ll show the ten public destinations first, then we can follow the main family journey through the live preview.”

### Slide 2 — Website at a glance

**On screen:** The ten public routes.

**Say:**

> “The public site includes Home, About Us, Care & Services, Life at Good Hope, For Families, Reviews, Referral Partners, Contact, Privacy Policy, and Accessibility.
>
> “The shared navigation and footer are intended to make the site predictable from page to page. Contact and tour actions remain easy to find, including a mobile call action. The privacy and accessibility information is available from the shared footer.
>
> “I’ll switch to the preview now. I’ll show the main journey rather than read every page word-for-word. Please stop me anywhere if you want to inspect a particular statement, image, or link.”

#### Live walkthrough

**Home**

> “On Home, the first screen introduces the community and provides the tour and call actions. The sections then lead into the family-owned commitment, care approach, dining, community life, recommendations, location, and the next contact step. We have kept the visual concepts clearly identified as illustrative in their accessible text.”

**Care & Services**

> “This page organizes the supplied service information so it is easier to scan. The language is qualified: it describes assisted-living services and nursing oversight within the applicable scope; it does not promise nursing-home or hospital-level care. We have not added Memory Care or Dementia Care as service categories.”

**Ask the client:**

> “Could the appropriate reviewer confirm that the care, admission, license, and service-scope wording on this page is accurate and approved for publication?”

**Life at Good Hope**

> “This page presents the supplied interior imagery in a manually navigable gallery rather than an auto-advancing carousel. The current images and any captions still need your confirmation for authenticity and publication rights. We should also complete a full deployed image-loading check; that remains on the QA list.”

**Reviews**

> “The page uses the three excerpts supplied for the project, with only the source and date information available in the source material. No reviewer names, ratings, aggregate score, or review count have been invented. We need confirmation that these excerpts are authorized for publication.”

**Contact**

> “The contact page shows the supplied phone, email, fax, address, and hours. The online inquiry flow is not enabled on this staging preview because the approved HTTPS form endpoint has not yet been configured. The page therefore gives visitors a call fallback. We are not going to submit a real contact request during this review.”

**Footer, Privacy, Accessibility**

> “The footer links to the supplied privacy and accessibility statements and includes the required contact, license/service disclosure, and AHCA consumer-information link. Please review these statements in context; implementation is not a substitute for your legal or regulatory approval.”

#### If the staging site is unavailable

**Say:**

> “The preview host is not responding reliably at the moment, so I won’t treat that as a product validation. I’ll continue with the screenshots and the documented smoke-check results, and we’ll record a fresh live review as a follow-up.”

#### If the Replit script error appears

**Say:**

> “The previous staging check observed a Replit-injected script being blocked by the site’s Content Security Policy. We have recorded it as a deployment-specific follow-up. We need to confirm whether Replit requires that script for this preview; we have not treated the console message as a successful site feature or changed the site policy to allow it.”

### Slide 3 — Acceptance criteria

**On screen:** Route/navigation, responsive layout, verified content, contact, accessibility, and release quality.

**Say:**

> “This slide separates three kinds of evidence. First, the deployed preview had a limited smoke check. Second, automated tests were run locally against the current source/build. Third, there are client and hands-on checks that still need sign-off.
>
> “For the live preview, the November 26 smoke check covered all ten routes returning HTTP 200 with a main heading, the mobile menu closing with Escape and returning focus, Home at four widths from 320 to 1440 pixels, and the visible Contact fallback links. That is a smoke check, not a complete manual audit of every page.”

**Explain local automated results:**

> “The latest recorded local suite had 35 Playwright tests and 11 axe checks passing. The Playwright coverage includes navigation, breadcrumbs, skip link, metadata, approved imagery, responsive behavior, client content, and contact-form scenarios. The axe checks cover the ten public routes plus the not-found page.
>
> “Those tests do not establish that a screen-reader user has completed the whole journey, that every browser and real device has been reviewed, that the care wording is approved, or that the live form endpoint works. We still need those checks.”

**Explain the form label:**

> “The contact acceptance criterion is currently met by the documented call fallback on staging. It is not a live web submission. The local form tests validate the implementation paths; after the client approves an endpoint, we need to configure it and test it safely in the deployed environment.”

**Ask:**

> “Would you prefer the initial release to remain call-first until the form provider and privacy wording are approved, or should we make enabling the online form a release prerequisite?”

Record the decision; do not configure a provider or process a real inquiry without approval.

### Slide 4 — Delivery timeline

**On screen:** October 4 foundation, October 15 initial site, November 22 brief implementation, November 26 staging smoke test.

**Say:**

> “These are completed historical milestones, not future deadlines. The foundation and static-site direction came first; the initial public-site structure followed; the client brief was then implemented across ten routes; and the staging preview received a basic smoke check on November 26.
>
> “The current remaining work is release preparation and client review. We have not assigned a new delivery date for those items because several depend on your approvals and configuration choices.”

**If asked about the original October demo dates:**

> “Those were planning dates in the original roadmap and have elapsed. We are showing the actual milestone history here; we should agree new dates only after we confirm the remaining owners and dependencies.”

### Slide 5 — Completed versus pending

**On screen:** Implemented scope and remaining sign-off/release items.

**Say:**

> “The completed work includes the ten-route static site, shared navigation and footer, supplied client content, restored owner-approved garden concepts with illustrative accessible text, and the recorded local automated checks. The Replit preview received the route smoke check described earlier.
>
> “One line on this slide needs clarification: it says ‘Choose production domain/host.’ The hosting decision has since been made: Cloudflare Pages is selected for Phase 1. What remains is to set up and verify the Pages deployment, confirm the final domain, and set the public site URL configuration. The final domain is still open.
>
> “The other main outstanding items are your review of care and license wording, confirming photo and review permissions, reconfirming business details, setting up an approved form endpoint if you want online inquiries, and completing manual accessibility, browser/device, performance, dependency, and security-header checks.”

**Explain imagery distinction:**

> “The two garden concepts are approved illustrations and are identified as illustrative. The supplied interior photographs are separate; we still need confirmation that they are authentic and approved for public use. No resident photographs should be added without the required release.”

**Ask the client to confirm:**

1. Care, admission, and license wording: who is the qualified approver?
2. Contact facts and business hours: are they current and formatted correctly?
3. Images and review excerpts: are the supplied items approved for publication?
4. Domain: should the next review use a Cloudflare `pages.dev` address, or should we plan for `www.goodhopemanor.com` after approval?
5. Contact: should the initial release remain call-only, or should an online form be enabled after provider/privacy approval?

### Slide 6 — Test snapshot and handoff

**On screen:** 10/10 live routes, 35 Playwright tests, 11 axe checks, passed live checks, and manual follow-up.

**Say:**

> “The three counts on this slide are not interchangeable. Ten out of ten is the route smoke check on the staging preview. Thirty-five is the latest recorded local Playwright suite. Eleven is the latest recorded local automated axe suite, including the not-found page.
>
> “The site has not received a full manual accessibility certification. The team still needs to complete the keyboard-only pass across pages, screen-reader review, zoom and text-spacing checks, cross-browser and real-device testing, and deployed gallery verification. The content, review/photo permissions, and release configuration also require the appropriate client approvals.”

**Close the slide:**

> “The current status is: implementation is in place; the preview has had a limited smoke check; automated local checks passed in the last recorded run; production approval and the remaining manual and configuration gates are still open.”

---

## 5. Future scope — explain without overpromising

**Say:**

> “The current build intentionally stops at the public informational site. The roadmap describes a later interactive phase, after Phase 1 sign-off. That phase is not included in the current preview, and we have not committed dates or estimates for it.
>
> “The earlier Documents and login discussion can be brought into that discovery phase. The proposed document categories included All, Visitation Policy, Monthly Activity Calendars, Menu, Resident Notices, and Other Facility Documents. The role examples were a chef who can update only the menu, a manager with access to selected categories, and an owner with broader access. Those are requirements to confirm and design—not permissions that exist today.
>
> “Before implementation, we would agree the user roles, category-level permissions, who can create and revoke accounts, what documents can be public or staff-only, file size and retention limits, and how changes are audited. We would also choose and threat-model the authentication, database, and private file-storage approach. The upload allow-list previously discussed—PDF, DOCX, and images—would need server-side validation and malware/content checks; checking only a filename extension would not be sufficient.
>
> “The broader Phase 2 roadmap also describes secure administrator authentication, inquiry/CRM integration, notifications, tour scheduling, selected content management, database persistence, and backup/restore. We should prioritize and estimate these as separate work packages after the Phase 1 release decisions.”

**Do not say:** “The portal will be ready by [date],” “uploads will be safe because only those extensions are allowed,” or “a manager can access the database.” Access control should be enforced in the application and storage layer; normal users should not receive direct database access.

---

## 6. Decisions to capture before ending

Read each item aloud and record the answer or the person who will follow up.

| Decision / approval | What to record |
|---|---|
| Care, admission, service-scope, and license language | Approved wording or named reviewer and review date |
| Business facts | Confirmed address, phone, email, fax, and hours |
| Photo permission | Which supplied images are approved; resident releases remain mandatory before any resident photo is used |
| Review permission | Whether the three supplied excerpts and current attribution are approved |
| Domain and staging path | `pages.dev` review URL or approved plan for `www.goodhopemanor.com`; no DNS change without explicit approval |
| Contact path | Keep call-only for initial release, or approve provider/privacy review and form activation |
| Phase 2 priority | Whether document management/login, CRM/inquiry workflow, or scheduling should be explored first |
| Client review cadence | Preferred contact, channel, and meeting frequency |

---

## 7. Recommended ongoing client contact

Offer this as a proposal and ask what works for the client; it is not an existing commitment.

1. **One shared action register:** item, status, owner, evidence needed, target date agreed with that owner, and decision/approval record.
2. **A short weekly check-in while release blockers are active:** review approvals, preview feedback, and next dependencies. If weekly meetings are inconvenient, use an agreed written update cadence instead.
3. **Written recap after each review:** decisions, unresolved questions, owner, and next check-in. Ask the client to correct misunderstandings promptly.
4. **Review in small batches:** send one page or approval group at a time (care/legal wording, contact facts, then photos/reviews) rather than waiting until the end for all feedback.
5. **Explicit release gate:** proceed to the production-domain/DNS step only after the client confirms the domain path and approves the exact DNS change. Keep the current destination and unrelated records untouched unless the client explicitly authorizes a change.
6. **Phase 2 discovery checkpoint:** once Phase 1 is approved, hold a separate requirements session for document roles, categories, file policy, authentication, audit, storage, and data retention before estimating or building the portal.

**Suggested closing language:**

> “To keep this moving without making assumptions, we’ll send a short recap with today’s decisions and open items. Please tell us who should approve each content and image item, which contact path you prefer for the first release, and whether a weekly check-in or written update is better for your team. We’ll agree dates with the owners once those dependencies are clear.”

---

## 8. Questions the client may ask

### “Can staff upload documents now?”

> “No. The current site is a static public site and has no login, Documents page, database, or upload path. The portal was deferred. We can scope it as a later phase after confirming users, permissions, document categories, security, and retention.”

### “Is the site ready to launch?”

> “The public-site implementation and recorded automated checks are in place, and the Replit preview received a limited smoke check. We are not calling it production-ready yet: the final domain/deployment setup, endpoint decision, client approvals, manual checks, and release gates remain.”

### “Did you test accessibility?”

> “Automated axe checks passed in the latest recorded local run, and some keyboard behavior was checked on staging. That is not the same as a manual accessibility audit. Screen-reader, full keyboard, zoom, cross-browser, and real-device review remain.”

### “Why is the form not working?”

> “The form endpoint has not been approved or configured, so the preview uses the call fallback. We avoided routing real inquiries to an unapproved provider. Once the endpoint and privacy handling are approved, we can configure it and run a safe end-to-end verification.”

### “Why are there no dates for the remaining items?”

> “Several tasks depend on client approvals and provider/domain decisions. We would rather agree a realistic schedule with the owners after today’s decisions than present estimates as committed delivery dates.”

### “What does the Replit console message mean?”

> “A script injected by the preview platform was blocked by the site’s Content Security Policy in the prior smoke check. We need to determine whether the preview platform requires it. We have not relaxed the policy or treated the message as a feature.”

---

## 9. Post-demo handoff

Within the agreed follow-up window:

- Send the client a concise decision/action summary and the demo link.
- Attach or link the current deck and this checklist if useful.
- Record approvals verbatim; mark unresolved content as pending rather than editing it based on assumption.
- Update the action register and the project memory with confirmed decisions.
- Schedule the next review using the cadence the client chooses.
- Do not configure production DNS, enable a form provider, add public claims/images, or begin the document portal until the necessary approval is recorded.

## 10. Project references for the presenter

- [Product requirements and acceptance criteria](./PRD.md)
- [Development and content guardrails](./RULES.md)
- [Architecture and Phase 2 security/compliance gates](./ARCHITECTURE.md)
- [Design system](./DESIGN.md)
- [Phases and QA checklist](./PHASES.md)
- [Project memory and current status](./MEMORY.md)
- [Client requirements readiness report](./CLIENT-REQUIREMENTS-READINESS.md)
- [Cloudflare Pages deployment guide](./DEPLOYMENT.md)
