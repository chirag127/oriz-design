# Oriz Design: agent instructions

Free design tools that run in the browser, served at `oriz.in/design/`. Thirteen tools in five groups:
Color, Accessibility, Typography, CSS effects, Brand and icons. Files and colors never leave the device.

Read `okf/index.md` first. It links the architecture, the commands and the decisions.

## Stack

- Next.js 16.5.1 App Router, `output: 'export'`, `trailingSlash: true`, `basePath: '/design'`.
- The build runs through webpack (`next build --webpack`). `scripts/postbuild.ts` flattens RSC segment files,
  checks every asset URL starts with `/design`, and fails above 19,000 output files.
- React 19, Tailwind 4, shadcn/ui on Base UI (`@base-ui/react`), default look, system font. Lucide icons.
- Color math: culori. Pickers: react-colorful. File drop: react-dropzone. ZIP: fflate (dynamic import).
- Shell, SEO, consent, ads and AI come from oriz-kit tarballs in `vendor/` (`file:` dependencies).
- TypeScript strict, Biome, Vitest, Playwright with axe. pnpm 12, Node 22.14 or newer.
- Cloudflare Worker `oriz-design`, static assets only, `assets.base_path` `/design`, `404-page`. Preview on
  workers.dev only.

## Commands

| Job | Command | Healthy output (tail) |
| --- | --- | --- |
| Type-check | `pnpm typecheck` | no output, exit 0 |
| Lint and format check | `pnpm lint` | `Checked N files in ...ms. No fixes applied.` |
| Unit tests | `pnpm test` | `Test Files  4 passed (4)` |
| Build | `pnpm build` | `postbuild: N files (limit 19000), 18 HTML pages, all under /design.` |
| JS budget | `pnpm check:budget` | `Budget OK (limit 220 KB gzip per page, 18 pages)` |
| End-to-end tests | `pnpm test:e2e` | `23 passed` |
| Local preview | `pnpm preview` | serves `out/` at `http://127.0.0.1:4323/design/` |
| Deploy | `pnpm deploy` | needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` |

Run `pnpm build` before `pnpm check:budget` and `pnpm test:e2e`.

## Rules

- Every page stays at or under 220 KB of gzipped first-load JS. Pages sit at about 201 to 216 KB: add heavy
  code only with dynamic `import()`.
- Tool copy (intro, steps, FAQs) lives in `lib/tools.ts`. Sidebar, home page, sitemap and e2e routes read it.
- Pure logic lives in `lib/` and has unit tests. Components in `components/design/tools/` only render.
- No AI is required for any tool. The brand kit AI assist is optional and uses `@chirag127/ai-settings`.
- No ads on AI answer areas (`ads: false` on the brand kit tool).
- Deploy only to `*.workers.dev`. Do not add `oriz.in` routes or DNS records here.
- To update a kit package: copy the new tarball from `oriz-kit/.tarballs/` into `vendor/`, then `pnpm install`.

## Knowledge

- OKF v0.3 bundle in `okf/`. Update notes in place. Never create `log.md`.
