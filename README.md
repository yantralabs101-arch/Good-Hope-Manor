# Good Hope Manor

An accessible, static website MVP for Good Hope Manor, built with Next.js App Router, TypeScript, and Tailwind CSS.

## Run locally

Use Node.js 22.19.0 as specified in `.nvmrc`, then install dependencies and
start the development server:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The production build is a static export in `out/`.
The development server and production build generate optimized WebP copies of
the selected supplied images automatically. Run `npm run images` to regenerate
them manually.

```bash
npm run lint
npm run typecheck
npm run build
npm run test:a11y
npm run test:e2e
npm run check:content
```

Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS domain before release. Set `NEXT_PUBLIC_FORMSPREE_ENDPOINT` to the approved HTTPS form endpoint to enable tour requests. See `.env.example`; do not commit real environment files.

## Routes

Home, About Us, Services, Life at Good Hope, For Families, Reviews, and Contact. Shared navigation, breadcrumbs, skip link, footer, and mobile call/tour bar are included.

## Project notes

- Read the project requirements in [`docs/`](./docs/) before making changes.
- The pages use concise copy grounded in the information provided in `docs/` and show the supplied, unwatermarked room images. Images are resized, converted to WebP, and stripped of metadata before use. Two visibly watermarked images are excluded.
- The Life page includes original, clearly labelled conceptual illustrations for creative, dining, and reading moments. They are not photographs of the community or confirmation that these activities are offered.
- The reference site's editorial typography inspired Newsreader headings and Source Sans 3 body text. Good Hope Manor's documented color palette remains in place.
- Shared actions now use rounded pill controls, a recessed desktop navigation track, a keyboard-contained mobile side drawer, and a dark CTA band. These treatments use the existing approved color tokens; they do not introduce a new palette.
- Missing specifics are not fabricated: the exact review text and official Google Business profile, business hours, leadership details, public email, privacy policy, regulatory disclosures, final domain, and approved form endpoint still need confirmation.
- A Google Maps search link is provided as a lookup and directions fallback; it is not represented as the official business profile.
- The address and phone number are taken from the project specifications and still need client confirmation. Confirm image authenticity and usage approval before production release.
