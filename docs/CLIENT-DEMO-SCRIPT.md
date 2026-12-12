# Good Hope Manor Website Demo — Client Presentation Script

- **Purpose:** Presenter-ready talk track for the nine-slide deck and live website walkthrough.
- **Audience:** Good Hope Manor owner/manager and client reviewers.
- **Suggested duration:** 30–40 minutes, including the website walkthrough and questions.
- **Presentation:** [`Good-Hope-Manor-Website-Overview-QA-Timeline.pptx`](../Good-Hope-Manor-Website-Overview-QA-Timeline.pptx)
- **Preview:** <https://definite-jumpy-ports.replit.app/>
- **Status:** The 10-page public website is implemented. Client approvals and production setup remain. This is a review, not production sign-off.

## Presenter plan

| Part | Presenter | What they cover |
|---|---|---|
| Welcome and team introduction | Nintu | Slide 1 |
| Website overview and live demo | Aditya (about 35%) and Reshma (about 65%) | Slides 2–3, then the live site |
| Acceptance, timeline, delivery status, and testing | Aditya | Slides 4–7 |
| Hosting and going live | Akhil | Slide 8 |
| Thank-you and client Q&A | Nintu | Slide 9 |

During the live demo, Aditya introduces the site, shared navigation, and Home page. Reshma leads the deeper page walkthrough. Aditya should hand over clearly rather than both presenters narrating at once.

## Before the meeting

1. Open the deck and preview in separate windows. Test the preview and key pages immediately before the call.
2. Keep the Home page open in a second tab as a fallback. Do not submit a real contact request; the online form is not enabled.
3. Use the planned sequence: slides 1–3 → live website → return to slide 4 → slides 4–9.
4. Have an action log ready. For each item, record the decision or approval needed, the owner, and a follow-up date agreed with that person.
5. Confirm who can approve care and licensing wording, contact details, photos, reviews, and the domain.
6. If the preview is unreliable, say so plainly and continue with the deck. A prior smoke check is not proof that the site is available now.

### Deck wording to reconcile before presenting

- **Slide 6** still lists “Choose production domain/host.” **Slide 8** also says the next step is to choose a permanent home. Project memory records **Cloudflare Pages as selected for Phase 1**, while its account/project setup and deployment are still pending. The final domain is undecided. Update the slides if possible; otherwise use the clarification in the Slide 6 and Slide 8 scripts.
- Slide 8 includes indicative plan and price statements, and says the domain switch takes minutes with no downtime to plan around. Do not present pricing, commercial eligibility, or uninterrupted cutover as guaranteed. Confirm current terms and plan the DNS change with the client before making it.

## Keep these facts straight

- **Preview vs. production:** The Replit URL is a review preview, not the permanent public website. The existing website remains in place until the client approves a production cutover.
- **Automated vs. hands-on checks:** The most recent recorded local run on December 10, 2026 passed lint, typecheck, static build, content checks, 35 Playwright tests, and 11 automated axe checks. These are local results, not a live-site certification.
- **Live preview smoke check:** On November 26, 2026, the 10 public routes returned HTTP 200 and had a main heading. The mobile menu's Escape/focus-return behavior, Home at 320, 390, 768, and 1440 px, and the Contact fallback links were checked. This was limited smoke testing.
- **Performance:** The December 10 Lighthouse run did not meet the target on Home (91) or Life at Good Hope (94). Five other tested routes were 95 or higher; three public routes were not covered by that run. Do not say the performance gate passed.
- **Accessibility:** Automated axe checks passed, but manual keyboard, screen-reader, zoom, cross-browser, and real-device sign-off remains open. Do not describe the site as certified.
- **Contact:** The staging page uses a call fallback because an approved online-form endpoint is not configured. Do not test with a real inquiry.
- **Images and reviews:** The two garden concepts are illustrations, not photos of actual residents or staff. The supplied interior-photo rights/authenticity and review authorization still need client confirmation. No resident photo should be added without the required release.
- **Future portal:** The current site has no Documents page, login, database-backed document library, role permissions, or upload feature. Those are future-scope items, not hidden or partially working features.

## Run of show

| Segment | Suggested time |
|---|---:|
| Slide 1 — Welcome and team | 2 min |
| Slides 2–3 — Overview and route list | 3 min |
| Live website walkthrough | 6–8 min |
| Slides 4–7 — Acceptance, timeline, status, and testing | 10–12 min |
| Slide 8 — Hosting and launch path | 4–5 min |
| Slide 9 — Feedback and Q&A | 5–10 min |

If time is short, prioritize the website walkthrough, release blockers, and the client's decisions. Do not omit the distinction between local automated results and pending manual/client checks.

## Slide-by-slide script

### Slide 1 — Team introduction

**Presenter: Nintu**

**Say:**

> “Good morning/afternoon, and thank you for meeting with us. We’re here to walk you through the Good Hope Manor website, show you the current preview, and hear your feedback.
>
> “Our team brings together design, implementation and testing, hosting, and project coordination. Reshma leads solution design, Aditya leads design review and testing, Akhil focuses on hosting and deployment, and I coordinate the project and client follow-up.
>
> “We’ll show what is in the current build, what we have checked, and what still needs your review before anything goes live. Please interrupt us with questions or feedback at any time.”

**Transition:**

> “Aditya will start with the website overview and show how the public pages are organized.”

### Slide 2 — A website built around feeling at home

**Presenter: Aditya**

**Say:**

> “This is the current public website: a mobile-friendly place where families, prospective residents, and referral partners can learn about Good Hope Manor and find contact information.
>
> “The link shown here is a preview for review. It is not the final address for the public launch. We’ll first look at the page structure, then leave the slides briefly to walk through the website itself.”

**Plain-language note if asked:** “Mobile-friendly” means the layout adjusts to fit phones and tablets as well as computers.

### Slide 3 — Website at a glance

**Presenter: Aditya**

**Say:**

> “The site has ten public pages: Home, About Us, Care & Services, Life at Good Hope, For Families, Reviews, Referral Partners, Contact, Privacy Policy, and Accessibility.
>
> “We’ve organized them so visitors can move between topics using the same navigation. The phone and tour actions are easy to find, including on smaller screens.
>
> “We’ll pause the presentation here and show the actual preview. I’ll begin with the Home page and shared navigation, then Reshma will take you through the main information pages.”

#### Live website walkthrough — insert between Slides 3 and 4

**Aditya — first 35% (about 2–3 minutes)**

1. **Start at Home.** Point out the page introduction and the main tour and call actions.
2. **Show the shared navigation.** Explain that the same navigation is available throughout the site. On a narrow screen, show the Menu button and the persistent call/tour actions if practical.
3. **Show a short part of the Home page.** Point out that the sections lead visitors from an introduction to services, community information, and contact.
4. **Hand off to Reshma:**

> “That’s the first part of the visitor journey. Reshma will show how the detailed information is arranged across the rest of the site.”

**Reshma — remaining 65% (about 4–5 minutes)**

1. **Care & Services:** Explain that the page organizes the supplied information into readable sections. Ask the client to confirm the care, admission, and license wording with the appropriate reviewer. Do not promise services beyond the supplied, qualified wording.
2. **Life at Good Hope:** Show the supplied interior imagery and explain that the gallery is manually browsed rather than moving automatically. Make clear that client confirmation of photo authenticity and publication rights is still needed.
3. **For Families, Reviews, and Referral Partners:** Point out that these pages provide separate paths for family questions, supplied review excerpts, and referral information. Ask the client to confirm the review excerpts and attribution are authorized.
4. **Contact and footer:** Show the phone, email, address, and other listed contact details. Explain that the online form is not active on the preview and the page currently gives a call fallback. Show the privacy and accessibility links if time allows.
5. **Return to the slides:** Say, “That completes the website walkthrough. We’ll return to the deck and talk through what has been checked and what still needs approval.”

**If the preview is unavailable:**

> “The preview isn’t responding reliably at the moment. I don’t want to treat that as a successful live check, so we’ll continue with the documented results and arrange another live review.”

**Do not:** submit a real inquiry, describe the garden illustrations as real residents or staff, or treat a visible page as client approval of its content.

### Slide 4 — Acceptance criteria

**Presenter: Aditya**

**Say:**

> “This slide shows how we’re checking the website against the agreed requirements. Some items have passed a specific check, some are waiting for your content or compliance review, and some depend on production setup.
>
> “The preview check confirmed that all ten public page addresses responded and displayed a main heading. Home was also checked at several screen widths without horizontal overflow. That is useful evidence, but it does not mean every page and every device has completed a full manual review.
>
> “For contact, the current result is the documented call fallback. The online inquiry form is not enabled because an approved form destination has not been configured. The accessibility tools found no issues in the recorded automated run, but hands-on checks still need to be completed.
>
> “Content and release readiness need your review too. In particular, we need approval of the care and licensing wording, photo and review permissions, and the final domain and contact approach.”

**Ask:**

> “Who should be the approver for care and licensing wording, and who should confirm the photos and review excerpts?”

Record names and follow-up steps; do not imply the meeting itself is final approval.

### Slide 5 — Delivery timeline

**Presenter: Aditya**

**Say:**

> “These dates show work completed to date: the project foundation, the initial website structure, implementation of the supplied brief across ten public pages, and a limited smoke check of the preview.
>
> “These are historical milestones, not new delivery promises. The next dates depend on the approvals and choices we agree together today. We’ll propose a follow-up schedule after those owners and dependencies are clear.”

### Slide 6 — Completed versus pending

**Presenter: Aditya**

**Say:**

> “The public-site implementation is in place: ten pages, shared navigation and footer, and information based on the materials supplied for the project. The preview has had a limited route check, and the latest recorded local automated checks passed.
>
> “Several release items are still open: client and regulatory review of wording, confirmation of photo and review permissions, manual accessibility and device checks, performance improvements, and approved contact-form setup if you want online inquiries.
>
> “One line on this slide needs an update. Cloudflare Pages has been selected for Phase 1, but the Good Hope Manor account and deployment have not been set up. We still need to confirm the final domain and configure the site address. No change to your current website or domain will happen without your approval.
>
> “The Documents page and staff login were discussed as a possible later project. They are not included in this public-site build.”

**If the slide has not been updated:** Say the clarification above before moving on; do not repeat “choose production host” as the current status.

### Slide 7 — Test snapshot and team handoff

**Presenter: Aditya**

**Say:**

> “There are three different kinds of results here. The ten out of ten figure is a limited live preview route check from November 26. The 35 Playwright tests and 11 automated axe checks are from the latest recorded local run on December 10. The axe checks are part of the automated testing picture; these counts should not be added together as separate live checks.
>
> “The automated tests cover areas such as navigation, page content, responsive behavior, images, and contact behavior. On the preview, we also checked the mobile menu and its call fallback.
>
> “There are still important checks to do by hand, including a full keyboard walkthrough, screen-reader review, zoom and text-spacing review, and testing on other browsers and real devices. We also need to complete the remaining performance checks. The latest recorded Lighthouse run scored Home at 91 and Life at Good Hope at 94, below the project target of 95. Three of the ten public pages were not included in that Lighthouse run.
>
> “So our honest summary is: the site is implemented, a limited preview smoke check was completed, and the latest recorded local automated checks passed. We are not calling the site fully launch-ready until the remaining performance, manual, client-approval, and production checks are complete.”

**Plain-language explanation if needed:** “Automated checks are repeatable software tests. They help catch common problems, but they cannot replace a person using the site with a keyboard, screen reader, or real phone.”

### Slide 8 — Hosting and going live

**Presenter: Akhil**

**Say:**

> “This slide compares two ways the website could be hosted. The domain goodhopemanor.com is registered with GoDaddy, and the current preview is only for review. The existing website stays in place until a replacement is configured, checked, and approved.
>
> “For this Phase 1 project, Cloudflare Pages has been selected as the hosting direction. The account and deployment still need to be set up in Good Hope Manor’s ownership. The final domain is also still to be confirmed.
>
> “The GoDaddy option is shown as an alternative on the slide. Any price or plan details should be checked against a current quote, including renewal price and commercial terms. For Cloudflare, we also need to confirm the plan terms for the organization’s use. We should not decide based only on the headline price.
>
> “Whichever setup is approved, the hosting account should belong to Good Hope Manor, use two-step sign-in, and provide a secure HTTPS connection. We’ll test the new destination before any domain change. The timing and DNS steps will be confirmed with you; we won’t promise a no-downtime switch or make a change without your approval.”

**Before presenting:** If slide 8 still says “choose” or promises a switch “with no downtime to plan around,” explain that Cloudflare is the current project selection and that the cutover will be planned and verified. Do not present the slide's indicative price or no-downtime statement as a guarantee.

**Transition:**

> “Once the host and domain steps are agreed, we’ll share the setup and verification plan before making any change. Nintu will close with your feedback and questions.”

### Slide 9 — Thank you, questions and answers

**Presenter: Nintu**

**Say:**

> “Thank you for reviewing the website with us. We’d like to hear what feels right, what needs adjustment, and whether anything important is missing.
>
> “Before we close, we’ll capture the approvals and open decisions: the content and licensing reviewer, contact details, photo and review permissions, the contact-form approach, and the domain and hosting setup.
>
> “We’ll send a written recap with the decisions, open items, owners, and dates agreed with those owners. We will not treat anything as approved if it still needs your review.”

**Invite feedback:**

> “What would you like changed before the next review? Is there a page or statement you’d like us to revisit together?”

Pause and let the client respond. Nintu records the feedback and confirms each action aloud before ending.

## Future scope — only if the client asks

**Suggested response:**

> “The current build is the public information website. A Documents page and staff login are not available today. If you want to proceed with them, we should first agree which documents are public or staff-only, the categories, user roles, who can grant access, and how changes are tracked.
>
> “For example, a chef might be allowed to update menus, while a manager or owner could have broader access. Those are examples to confirm, not permissions that exist in the current site. We would also plan secure sign-in, private document storage, backups, and checks on every uploaded file. Limiting the visible file types alone would not be enough to make uploads safe.
>
> “We can schedule a separate requirements discussion after the public-site release decisions. We would confirm the scope and estimate before promising dates.”

Avoid implying that a staff member should access the database directly. Normal users should use the application, with access limited by their approved role.

## Questions the client may ask

### “Can we launch it now?”

> “The public pages are implemented, but we are not calling this production-ready yet. The domain and hosting setup, client approvals, remaining performance work, manual checks, and any contact-form decision still need to be completed.”

### “Did accessibility testing pass?”

> “The recorded automated checks passed, and some keyboard behavior was checked on the preview. A full manual keyboard, screen-reader, zoom, and device review is still open, so we are not describing this as an accessibility certification.”

### “Can families send a message through the site?”

> “Not on this preview. The page currently provides a call fallback because an approved form destination has not been configured. We can enable and test an online form after you approve the provider and related privacy wording.”

### “Can our team update documents?”

> “Not in the current build. There is no Documents page or staff portal yet. We can define and estimate it as a separate phase once the roles, access rules, and file handling requirements are agreed.”

### “When will the remaining work be done?”

> “We should agree dates after we confirm the client approvals and setup decisions. We’ll list each action, its owner, and the dependency, then share a realistic schedule.”

## After the meeting

- Send a concise recap with the preview link, decisions, open questions, owners, and dates agreed with those owners.
- Record client approvals in the project action register; keep unresolved items marked pending.
- Update the presentation if its hosting or release-status wording is still stale.
- Do not change production DNS, enable a form provider, publish unapproved images or claims, or begin the staff document portal without the required approval.

## Project references

- [Product requirements and acceptance criteria](./PRD.md)
- [Development and content guardrails](./RULES.md)
- [Architecture and Phase 2 security/compliance gates](./ARCHITECTURE.md)
- [Design system](./DESIGN.md)
- [Phases and QA checklist](./PHASES.md)
- [Project memory and current status](./MEMORY.md)
- [Client requirements readiness report](./CLIENT-REQUIREMENTS-READINESS.md)
- [Cloudflare Pages deployment guide](./DEPLOYMENT.md)
