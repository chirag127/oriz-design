---
type: Decision
description: Framework, library and feature decisions for oriz-design, with the round 21 rules they follow.
tags: [decisions, nextjs, color, ai]
generated:
  by: claude
  at: 2026-12-11
---

# Decisions

- Next.js static export, like oriz-documents (round 21: all apps in Next.js). Rebuilt fresh; the repo did not
  exist before.
- Migrated from `oriz-color`: converter, harmonies, gradients, contrast, image palette. Harmonies now rotate in
  OKLCH and the image palette uses k-means++ in OKLab instead of 4-bit buckets.
- Migrated from `oriz-palette-ai`: brand kit, token export. The AI brand generator became an offline keyword
  palette (`lib/color/words.ts`) plus an optional `<AiAssist>` that only suggests hex colors, which are then
  contrast-checked in the browser.
- Dropped in round 21: design caption copy, SVG icon generation, image plain-words edits.
- Added from round 21 prep: color-blind simulator, type scale, shadow and radius generators, favicon generator,
  color scale, contrast fixer, curated font pairs (build-time list, SIL OFL only).
- Font previews load from Google Fonts only after a tap.
- Libraries: culori (color math), react-colorful, react-dropzone, fflate (lazy), Base UI slider and button.
- Biome: `noArrayIndexKey` is off in `components/design/tools/` because swatch lists may repeat colors.
- Ads: kit `AdSlot` below tools; off on the brand kit page (AI output area).
- JS budget: pages are 205 to 218 KB gzip against the 220 KB cap. Mostly Next.js, React and the kit shell.
