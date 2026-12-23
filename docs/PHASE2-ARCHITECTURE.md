# Phase 2 Architecture — Staff Portal

**Status:** calendar/file workflows and the first social-style posts workflow are implemented locally; real authentication, Cloudflare bindings, owner decisions, and production readiness remain open.
**Scope:** one invite-only staff portal for department calendar entries, a staff file library, and posts for a read-only public updates feed. Tour requests, scheduling, comments, and reactions are separate follow-up work.
**MFA:** on hold until the client approves the provider plan, current cost, and policy.

## Components and data ownership

| Area | Choice | Responsibility |
|---|---|---|
| Public website and portal UI | Static Next.js export | `/staff/` and `/staff/login/` contain UI only, never private records. |
| Identity | Clerk | Sign-in, sessions, invitation and (if approved) MFA. Public sign-up must be disabled. |
| API | Cloudflare Pages Functions under `/api/` | Verify each bearer token, D1 membership, permission, department scope, and mutation origin. |
| Structured data and RBAC | Cloudflare D1 (SQLite) | Staff IDs/roles/departments, permissions, calendar/file/post metadata, review state, and audit entries. |
| File bytes | Private Cloudflare R2 | Uploaded PDFs and images; objects are served only through an authorized Function. |
| Local development | Wrangler local D1/R2 emulators | Separate from Cloudflare-hosted resources; local configuration uses a dummy D1 ID. |

```text
Staff browser ── sign-in/session ──► Clerk
Staff browser ── bearer token ─────► Pages Function /api/staff/*
                                        ├─ verify signature + configured authorized party
                                        ├─ load active D1 membership and permissions
                                        ├─ enforce department and role scope
                                        └─ access D1 records / private R2 objects
Public browser ────────────────────► /api/public/*
                                        ├─ return explicitly published calendar data/images
                                        └─ return public, approved community posts/images
```

The browser UI is not a security boundary. Do not rely on hidden controls or role values from the client. Every protected read and mutation is authorized again by the Function. Keep `output: "export"` enabled; do not add Next.js middleware, Server Actions, or request-dependent Next Route Handlers.

## Roles and scope

| Role | Scope in the current implementation |
|---|---|
| `owner` | All departments; can edit and publish content, archive content, and has the staff-management permission template. Account-management API/UI is not implemented. Each owner must have a separate account. |
| `manager` | All departments; can edit and publish calendar/file content and archive items. The current permission template does not grant staff management or unrelated future modules. |
| `staff` | One assigned department; can view its content and create/edit its own drafts. Cannot publish public items or archive content. |

Department keys currently seeded are `activities`, `kitchen`, `housekeeping`, `admin`, `medical`, and `personal_care`. These are a provisional model, not an approved staffing chart. Owners must confirm the labels and assign each person to an appropriate department before real use. The two owners jointly own/run the home; do not create shared owner credentials.

## Implemented content workflow

- The staff calendar uses a familiar seven-column month grid, compact month picker, previous/today/next navigation, expandable event chips, and day/week/month views with multiple entries per date. Narrow screens use an agenda layout. Staff can schedule entries for their assigned department and edit their own drafts; owners/managers can view all departments and publish eligible entries. Removing an entry archives it and preserves its audit history.
- Calendar reads are limited to the visible ISO date range; Pages Functions validate that range and enforce role/department scope. Staff can also upload PDF/JPEG/PNG/WebP files up to 10 MB and edit their own file drafts in their assigned department.
- Owners/managers can view all departments, edit content, mark eligible calendar entries or images public, and archive items. Public image links are available only after publishing. PDFs remain staff-only until PDF metadata sanitization is implemented.
- Staff can submit text posts with optional sanitized JPEG/PNG/WebP images for review. Owners/managers can approve for the public `/updates/` page or for staff in that department, reject, or archive. Owners/managers may also publish posts directly to either audience.
- The public feed exposes only published posts explicitly marked public; it omits department and author identifiers. Staff-only content remains department-scoped. The public feed is read-only: no public accounts, comments, reactions, or messaging.
- D1 stores the role/department mapping and file metadata; R2 stores private file bytes. Staff file downloads are authenticated and department-scoped.
- Public calendar data is served by `GET /api/public/calendar`; there is not yet a designed public calendar page. Public images are served only when D1 marks the file `public` and `published`.
- Public posts are served through `GET /api/public/posts`; post images are read through a public Function only while their post remains published and public. Staff post images require active staff authorization and matching department scope, except managers/owners who can review across departments.
- All file uploads require a no-resident-specific-health/care attestation. Image uploads also require staff-use/photo-release confirmation. Medical and personal-care calendar entries require group-only confirmation.
- These confirmations are attestations, not content scanning. Do not upload or enter resident-specific health or care details. Publishing resident imagery requires valid approval and any required photo release.
- Changes are recorded in the D1 audit log. Archived files are removed from R2 after the record is archived.

## Security requirements

- Configure Clerk invite-only sign-in, email verification/recovery, and approved origins. MFA stays off until client approval; do not represent password-only access as MFA.
- Set `CLERK_SECRET_KEY` only as a server-side Function secret. Set `CLERK_AUTHORIZED_PARTIES` to a comma-separated allowlist of exact trusted origins; never derive it from a request URL or header.
- A missing/invalid token returns an authentication error. Missing/disabled D1 membership or permission denies access. Never trust browser state or Clerk public metadata for authorization.
- Mutations require the expected same-site `Origin`. Do not add permissive CORS. Staff API responses are `no-store`.
- Validate file size and signatures on the server. Strip common metadata from supported image types; keep R2 private and use `nosniff`/sandbox response headers.
- Do not log tokens, passwords, private records, or uploaded file contents.
- Use separate Clerk instances/keys and D1/R2 resources for local, preview, and production. Never point preview at production data.
- `/staff/` and `/staff-preview/` are noindex; robots directives are not access control. The preview route uses fictional sample data and in-memory interactions only.

## Storage responsibility

| Data | System |
|---|---|
| Passwords, identity verification, sessions, MFA factors | Clerk |
| Clerk-user IDs, role/department assignments, permissions, calendar/file metadata, audit entries | D1 |
| Post text, department, workflow state, visibility, attestations, audit entries | D1 |
| Uploaded document, file, and post-image bytes | Private R2 |

## Remaining decisions and setup

- Configure isolated Clerk development and Cloudflare Pages preview bindings, then verify real sign-in and membership/department authorization.
- Owners must approve role assignments, department mapping, invitation/offboarding process, and who can approve public content.
- Confirm whether a designed public calendar/resources page is wanted. Until then, the calendar is an API feed and public images have direct links.
- Owners must approve the public post policy, who reviews submissions, retention/deletion expectations, and the staff-only audience meaning (currently the post's department).
- Decide whether public PDFs are needed; if so, add and test a PDF metadata sanitization step before allowing them.
- Confirm content retention/deletion, file/photo approval, business continuity, and MFA budget/policy.
- Cloudflare-hosted D1/R2, Clerk keys/accounts, tour-request APIs, notifications, and booking workflows are not configured or included in this local implementation.

## References

- Project constraints: [ARCHITECTURE.md](./ARCHITECTURE.md), [RULES.md](./RULES.md), [PHASES.md](./PHASES.md)
- Cloudflare Pages Functions: https://developers.cloudflare.com/pages/functions/
- Cloudflare D1: https://developers.cloudflare.com/d1/
- Cloudflare R2: https://developers.cloudflare.com/r2/
- Next.js static export guide: https://nextjs.org/docs/app/guides/static-exports
