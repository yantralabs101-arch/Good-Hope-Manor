# Phase 2 Implementation Plan

**Direction:** one invite-only staff portal, with Clerk for identity, Cloudflare Pages Functions for the API, D1 for authorization and structured records, and private R2 for file bytes. Keep the public site statically exportable.

**Current status:** the local implementation includes staff sign-in UI, a D1-backed authorization model, department-scoped calendar, file, and post workflows, private R2 handling, a public `/updates/` feed, and a sample-only role preview at `/staff-preview/`. The public site still exports statically. Local migrations are applied; no hosted D1/R2, Clerk instance/keys, real accounts, or production Function environment is configured. Do not treat the sample preview as authentication or persistent storage.

## Delivery status

| Slice | Deliverable | Status / exit evidence |
|---|---|---|
| P2.0 — Access foundation | Clerk sign-in, D1 memberships/permissions, role-aware workspace, deny-by-default Functions | Implemented locally; real Clerk login and hosted preview authorization still need verification. |
| P2.1 — Calendar and file library | Department-scoped calendar drafts, day/week/month calendar views, date selection, file upload/download, owner/manager publishing and archive, audit trail | Implemented locally; requires owner UAT and hosted D1/R2 test. |
| P2.2 — Secure deployment and onboarding | Isolated preview environment, Clerk invite-only settings, membership provisioning/offboarding, MFA decision | Not complete; blockers below. |
| P2.3 — Posts and public updates | Staff submissions, owner/manager review, public or staff-only publishing, and public `/updates/` feed | Implemented locally; hosted D1/R2 validation, approval policy, and owner UAT remain required. Feed is read-only; comments/reactions are excluded. |
| P2.4 — Tour-request handling and scheduling | Inquiry API, staff triage, notifications, booking | Not implemented; choose provider, data/retention policy, and workflow first. |
| P2.5 — Production handoff | Monitoring, backup/restore, privacy review, owner UAT/training and operational runbook | Not started. |

## Implemented access model

- `owner`: all departments, content publication/archive, and staff-management permission template. There is no staff-management API or screen yet.
- `manager`: all departments, calendar/file publishing, post review and post publishing/archive; unrelated future permissions are excluded.
- `staff`: one assigned department, read access and own-draft create/edit; staff posts are pending review and cannot publish publicly or archive content.
- Department keys are provisional: activities, kitchen, housekeeping, admin, medical, and personal care. Owners must confirm the organization-specific mapping before adding real staff.
- Owners and managers see all departments. Staff access is enforced by Pages Functions, not just by client-side filtering.
- Group health-check events may be entered only when confirmed as general/group information. Resident-specific health or care details are out of scope.

## Calendar interface and behavior

- The staff calendar uses a familiar seven-column month grid, a compact month picker, previous/today/next navigation, and day, week, and month views. Event chips expand to show details and available controls. Narrow screens use a readable agenda instead of a cramped or horizontally scrolling grid.
- Staff can select a date in the grid, month picker, or date input, then schedule an entry for that date. Multiple entries remain visible on the same day.
- Staff can choose a date, schedule an entry for their assigned department, and edit their own drafts. Owners/managers can view all departments, change the department, and publish an eligible entry.
- “Remove from calendar” archives the entry; it does not permanently delete its audit history. Existing permissions still apply: staff cannot archive entries.
- Calendar reads request only the currently visible date range. Pages Functions validate the ISO boundaries and enforce role and department scope.
- `/staff-preview/` demonstrates these controls with fictional in-memory entries only. It is not a login and does not persist data to D1.

## Before a real team handoff

1. Hosting owner: create separate Clerk development/production instances and Pages preview/production environments; configure the exact trusted origins in `CLERK_AUTHORIZED_PARTIES`, server-only `CLERK_SECRET_KEY`, D1, and private R2.
2. Both owners: confirm the department list/labels, staff-to-department assignments, manager responsibilities, and account invitation/offboarding process. Give each owner a separate account.
3. Configure local/preview data with test identities only. Apply migrations `0001` through `0005`; do not use production D1 for this validation.
4. Run authenticated tests for missing/invalid token, unmapped/disabled membership, department isolation, manager/owner global view, post review and audience enforcement, public-feed privacy, and archived-file/post-image access. Current UI-preview tests do not replace these API tests.
5. Owners: approve the public-post policy, review responsibilities, staff-only department scope, retention, and image/photo-release process. Decide if public calendar/resources need a designed page and whether PDF publication is required.
6. Client: decide MFA policy and budget before enabling private production access. Do not implement custom MFA.
7. Team: define record/file retention, backups/restore, and who handles access removal and incident response.
8. Separately complete Phase 1 domain, form, content, regulatory, performance, and manual accessibility approvals.

## Team explanation

- **Clerk** stores identity credentials and sessions; it does not store app roles or calendar/file content.
- **D1** stores Clerk-user-to-role/department assignments, permissions, calendar entries, file metadata, post text/visibility/review state, and audit records.
- **R2** stores uploaded file and post-image bytes. Its bucket stays private; Functions authorize staff reads and expose only explicitly public, published post images.
- **Pages Functions** are the server-side access gate for D1 and R2. Static pages and hidden buttons are not security controls.
- **MFA** is deliberately deferred until owners/client approve provider configuration and cost. Verify current provider pricing/plan terms at decision time.

No sample account/password is bundled. `/staff-preview/` contains fictional examples and resets on reload; it is for UI walkthroughs only. For real local authentication, use a Clerk development instance and an invited test account as described in [DEPLOYMENT.md](./DEPLOYMENT.md).
