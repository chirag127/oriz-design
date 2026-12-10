# Oriz Design

Free design tools that run in your browser, at [oriz.in/design](https://oriz.in/design/).

- Color: converter (HEX, RGB, HSL, OKLCH, OKLab), palette generator, palette from image (k-means), color scale
  (50 to 950), gradient generator.
- Accessibility: WCAG contrast checker with automatic fix, color-blind simulator.
- Typography: type scale with fluid clamp(), font pairs (free Google Fonts).
- CSS effects: layered box shadow, border radius and blob shapes.
- Brand and icons: brand kit (palette, fonts, tokens), favicon generator (ICO, PNG, manifest).

Images and colors stay on your device. MIT licensed.

## Develop

```sh
pnpm install
pnpm dev
pnpm typecheck && pnpm lint && pnpm test
pnpm build && pnpm check:budget && pnpm test:e2e
```
