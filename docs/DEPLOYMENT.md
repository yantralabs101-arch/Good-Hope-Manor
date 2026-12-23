# Cloudflare Pages Deployment

This guide deploys the existing static Next.js export from GitHub. It does not require a GoDaddy hosting plan. The domain can remain registered at GoDaddy; connecting the repository to Cloudflare does not change GoDaddy DNS.

## Choose how people will reach the site

| Option | Visitor address | GoDaddy DNS change | Use |
| --- | --- | --- | --- |
| **1. Cloudflare preview/Pages address** | A Cloudflare `*.pages.dev` URL | No | Publish for client viewing while leaving the current domain destination untouched. |
| **2. Custom `www` domain** | `www.goodhopemanor.com` | Yes: update only the `www` record to the target Cloudflare provides | Make the Cloudflare site available at the client’s domain. The domain registration and DNS management can stay with GoDaddy. |

Both options use the same Cloudflare Pages project and Git deployment. Option 1 is reachable online, but uses a Cloudflare address. Option 2 uses the business domain and changes where `www` points. Do not change the apex (`goodhopemanor.com`), Replit verification records, or unrelated DNS records as part of the `www` change. Consider apex forwarding only after `www` works and the client approves it.

## One-time Git deployment setup

1. Confirm the exact reviewed commit is pushed to the GitHub repository `yantralabs101-arch/Good-Hope-Manor`.
2. In Cloudflare, open **Workers & Pages → Create application → Pages → Import an existing Git repository** and authorize the repository.
3. Set the production branch to `main`. Pull requests and other branches can receive preview deployments; merge reviewed work to `main` for production.
4. Set the build command to `npm run build` and the output directory to `out`.
5. Set the environment variable `NODE_VERSION` to `22.19.0`.
6. Before building, set `NEXT_PUBLIC_SITE_URL` to the client-approved HTTPS site URL. Until the production domain is confirmed, leave it unset; canonical URLs and absolute sitemap/Open Graph URLs will be omitted.
7. Set `NEXT_PUBLIC_FORMSPREE_ENDPOINT` to the approved HTTPS form endpoint before building to include and enable the tour-request form. If it is unset, the Contact page intentionally renders a call-for-assistance fallback instead. Never use a test endpoint in a production build.
8. Save and deploy. Cloudflare will build the static export and provide a `pages.dev` URL. Check the deployed pages, images, navigation and contact links.

The build script runs the image optimization step before Next.js generates the static export. The repository’s GitHub Actions workflow separately runs lint, typecheck, build, accessibility, end-to-end and Lighthouse checks on pull requests and pushes to `main`. Protect `main` so required checks pass before merging; Cloudflare’s build/deploy is a separate integration.

## Option 1: publish at the Cloudflare address

Share the Pages URL with the client. No GoDaddy DNS change is needed, and the current destination of `goodhopemanor.com` and `www.goodhopemanor.com` is unaffected. A production deployment on the Pages URL updates when approved changes are merged to `main`.

## Option 2: publish at `www.goodhopemanor.com`

1. In the Pages project, add `www.goodhopemanor.com` under **Custom domains** and follow Cloudflare’s domain verification/setup instructions.
2. In GoDaddy DNS, change only the conflicting `www` record to the exact target Cloudflare instructs you to use. Do not guess the target or delete unrelated records.
3. Wait for Cloudflare to verify the domain and issue TLS, then check `https://www.goodhopemanor.com` and the site’s routes.
4. Once `www` is confirmed and approved, decide whether to forward the apex domain to `www` through GoDaddy. Verify the forwarding before considering any apex DNS changes.

Adding a custom domain to the Pages project is required before its DNS record can serve the project. Cloudflare’s instructions for apex domains differ from subdomains; this guide uses `www` to avoid moving the domain’s nameservers.

## The `/stg/` suggestion

The current export is built to run at the root of its host. Deploying it unchanged gives a root site at `project.pages.dev/`; it does not create `www.goodhopemanor.com/stg/index.html` alongside a separate construction page at `/`. That layout needs additional build or hosting configuration. If the code and build must remain unchanged, use the `pages.dev` address for review, or use a staging subdomain after agreeing to its DNS change.

## Phase 2 staff portal (not production-ready)

Phase 2 adds Cloudflare Pages Functions from the repository-root `functions/` directory while preserving the existing static export. Do not add Next.js middleware, Server Actions, or request-dependent Route Handlers to the exported app.

| Setting | Where it belongs | Notes |
|---|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Pages build environment | Public key used by static `/staff/` pages. Use separate development/preview and production Clerk instances. |
| `CLERK_SECRET_KEY` | Pages Functions secret store | Server-only. Never add it to a `NEXT_PUBLIC_*` variable, source file, build artifact, or committed `.env` file. |
| `CLERK_AUTHORIZED_PARTIES` | Pages Functions environment variable | Comma-separated exact trusted origins for Clerk token verification (for example, `https://www.example.com`). Include only approved site origins; preview and production should be configured separately. |
| `DB` | Pages Functions D1 binding | Bind an environment-specific D1 database. Preview must not share production staff or inquiry data. |
| `MEDIA` | Pages Functions R2 binding | Keep the bucket private; staff files are streamed through an authorization-aware Function. |

The staff APIs include `GET /api/staff/me`, department-scoped calendar, file, and post endpoints under `/api/staff/`, and read-only public endpoints at `/api/public/calendar`, `/api/public/files/{fileId}`, and `/api/public/posts`. `/updates/` renders only public posts approved by an owner or manager. Protected endpoints verify the Clerk bearer token against the configured authorized-party allowlist, then check active D1 membership, role permission, and department scope. A Clerk account without an active D1 membership is denied. The static staff route, robots directives, and hidden dashboard controls are not authorization.

Before real staff sign-in can work, the hosting owner must configure a Clerk development instance, invite-only access, the publishable key, server-side secret, exact `CLERK_AUTHORIZED_PARTIES` values, D1/R2 bindings, and all migrations in `migrations/`. Create two separate owner identities and assign their Clerk user IDs in D1 only after those people approve. Do not create shared accounts or seed real credentials in this repository. For a no-auth visual walkthrough, use `/staff-preview/`; it uses fictional examples, does not call the APIs, and does not persist changes.

### Local D1 from the VS Code terminal

The repository includes `wrangler.local.jsonc` for a **local-only** D1 database. It uses a dummy ID and the Wrangler local SQLite-backed emulator; it does not create a Cloudflare database or need Cloudflare credentials. Keep `--local` and this config on every command; do not use `--remote` with it.

From the repository root, apply the migration and query the local tables:

```powershell
npx wrangler d1 migrations apply DB --config wrangler.local.jsonc --local
npx wrangler d1 execute DB --config wrangler.local.jsonc --local --command "SELECT role_key, label FROM staff_roles ORDER BY role_key"
npx wrangler d1 execute DB --config wrangler.local.jsonc --local --command "SELECT role_key, permission_key FROM staff_role_permissions ORDER BY role_key, permission_key"
npx wrangler d1 execute DB --config wrangler.local.jsonc --local --command "SELECT clerk_user_id, role_key, department_key, status FROM staff_members"
npx wrangler d1 execute DB --config wrangler.local.jsonc --local --command "SELECT department_key, label FROM staff_departments ORDER BY label"
```

Wrangler is a command-based SQL interface rather than an interactive `sqlite>` prompt: run another `d1 execute` command for each query. Local state persists under the ignored `.wrangler/` folder. To start over, stop Wrangler and remove only that local state directory; this does not affect any Cloudflare database.

### Local staff sign-in preview

The local database alone does not provide login. To view the signed-in workspace, use a Clerk **development** instance and your own invited test account; there is no shared/demo password in the repository.

1. In Clerk, create a development application, enable the sign-in method you want to test, disable public sign-up, invite your own test email, and allow the local origin `http://localhost:8788`. Accept Clerk's invitation and set your own password there.
2. Put the Clerk development publishable key in the ignored root `.env.local` file:
   ```dotenv
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   ```
3. Put the matching Clerk development secret in the ignored root `.dev.vars` file:
   ```dotenv
   CLERK_SECRET_KEY=sk_test_...
   ```
   Do not paste either value into chat, commit them, or use production keys for local tests.
4. Apply all local migrations, then add your invited Clerk user's ID to the **local** D1 database. Replace the example user ID and run this insert once:
   ```powershell
   npx wrangler d1 migrations apply DB --config wrangler.local.jsonc --local
   npx wrangler d1 execute DB --config wrangler.local.jsonc --local --command "INSERT INTO staff_members (clerk_user_id, role_key, department_key, status) VALUES ('user_replace_with_your_clerk_id', 'staff', 'activities', 'active')"
   ```
   The department must be one of the values returned by the `staff_departments` query. Use `manager` or `owner` only for an explicitly approved test identity; those roles can see all departments.
5. Build with the publishable key. Pages dev requires the standard root config name, so copy the local template only if `wrangler.jsonc` does not already exist:
   ```powershell
   Copy-Item wrangler.local.jsonc wrangler.jsonc
   npm run build
   npx wrangler pages dev out --port 8788
   ```
   The local `wrangler.jsonc` copy is Git-ignored and contains a dummy D1 ID. Never deploy it or use it with `--remote`. Keep a real hosting configuration separate; do not overwrite one if it already exists.
   Open `http://localhost:8788/staff/login/`, sign in through Clerk, and confirm the workspace shows the role. The local template allowlists `http://localhost:8788`; update the allowlist if using a different origin. Exercise only test data. Tour-request, notification, and booking workflows are not implemented.

This is a local preview only. It does not create or change Cloudflare-hosted D1/R2, and it does not make the portal production-ready. Production and preview need separate Clerk instances and D1/R2 bindings. The local `/staff-preview/` route can be used without Clerk for a visual walkthrough of department posts, manager approval, and public versus staff-only publishing, but does not demonstrate real authentication or authorization. Its **Public feed preview** filters the same fictional in-memory posts; it does not write them to D1. The real `/updates/` page reads only published, public D1 posts and remains empty until one is published through the authenticated workflow. `npm run dev` alone does not run Pages Functions; use the documented `wrangler pages dev` setup to test the D1-backed feed locally.

MFA is not enabled in this slice. Confirm Clerk's current MFA eligibility and pricing, plus client approval, before enabling MFA or allowing production access to private records. The Clerk sign-in component can use provider-configured MFA without a custom TOTP implementation.

## References

- [Cloudflare: Deploy a static Next.js site](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/)
- [Cloudflare: Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/)
- [Cloudflare: Custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)
