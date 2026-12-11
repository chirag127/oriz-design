---
type: Architecture
description: How oriz-design is built and served as the /design folder on oriz.in from one static Next.js export.
tags: [architecture, nextjs, cloudflare]
generated:
  by: claude
  at: 2026-12-11
---

# Architecture

## Routes

- `/design/` home with all tools by group, `/design/privacy/`, and one page per tool:
  `color`, `palette`, `image-palette`, `scale`, `gradient`, `contrast`, `color-blind`, `type-scale`,
  `font-pairs`, `shadow`, `radius`, `brand-kit`, `favicon`.
- `lib/tools.ts` is the single registry. Each tool page is `app/<slug>/page.tsx`, which wraps the client tool in
  `components/design/ToolPage.tsx` (breadcrumbs, JSON-LD WebApplication, HowTo, FAQPage and BreadcrumbList,
  how-to steps, FAQs, related tools, ad slot).

## Base path

- `next.config.mjs` sets `basePath: '/design'`. The export writes files at the root of `out/`; URLs start with
  `/design/`. `wrangler.jsonc` sets `assets.base_path: '/design'` so the Worker maps them back.
- `scripts/serve-out.ts` mimics that mapping for Playwright on port 4323.

## Logic and UI

- Pure logic in `lib/`: `color/core.ts` (parse, formats, WCAG, harmonies, scale, gradients, contrast fix),
  `color/vision.ts` (Machado 2009 simulation), `color/kmeans.ts` (k-means++ in OKLab), `color/words.ts`
  (palette from words without AI), `css-tools.ts`, `fonts.ts`, `favicon.ts` (ICO writer).
- Shell from `@chirag127/layout` via `components/shell/SiteShell.tsx` (server, builds the nav) and
  `DesignShell.tsx` (client: next/link, AdsProvider, ConsentBanner). Nothing is sticky. Layout 0.2.0: the
  desktop sidebar collapses to a 56 px rail and peeks a 256 px overlay on hover or keyboard focus; the header
  gear links to `https://oriz.in/settings/`.
- `components/shell/Breadcrumbs.tsx` is a client wrapper, because server pages cannot pass `next/link` to the
  kit breadcrumbs.

## Hosting

- Worker `oriz-design`, static assets only, no main script, `run_worker_first: false`,
  `not_found_handling: 404-page`. About 135 output files.
