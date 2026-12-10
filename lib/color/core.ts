// Pure color logic (no DOM). Migrated from oriz-color/src/lib/color.ts and extended with OKLCH harmonies,
// a 50-950 scale and a WCAG contrast fixer. Built on culori (MIT).
import {
  type Color,
  clampChroma,
  colorsNamed,
  converter,
  differenceCiede2000,
  formatHex,
  interpolate,
  nearest,
  type Oklch,
  parse,
  samples,
  wcagContrast,
} from 'culori';

const toRgb = converter('rgb');
const toHsl = converter('hsl');
const toOklch = converter('oklch');
const toOklab = converter('oklab');

export type ColorModel = 'hex' | 'rgb' | 'hsl' | 'oklch' | 'oklab';

/** Parses any CSS color. A bare hex value without `#` is accepted too. */
export function parseColor(input: string): Color | undefined {
  const value = input.trim();
  if (!value) return undefined;
  return parse(value) ?? (/^[0-9a-f]{3,8}$/i.test(value) ? parse(`#${value}`) : undefined);
}

/** Any color to `#rrggbb`, mapped into the sRGB gamut first. */
export function toHex(color: Color): string {
  return formatHex(clampChroma(color, 'oklch'));
}

/** Any CSS color string to `#rrggbb`, or null when it does not parse. */
export function normalizeHex(input: string): string | null {
  const color = parseColor(input);
  return color ? toHex(color) : null;
}

function round(n: number, digits = 0): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function formatAll(input: string): Record<ColorModel, string> | null {
  const parsed = parseColor(input);
  if (!parsed) return null;
  const hex = toHex(parsed);
  const color = parse(hex);
  if (!color) return null;
  const rgb = toRgb(color);
  const hsl = toHsl(color);
  const lch = toOklch(color);
  const lab = toOklab(color);
  return {
    hex,
    rgb: `rgb(${round(rgb.r * 255)} ${round(rgb.g * 255)} ${round(rgb.b * 255)})`,
    hsl: `hsl(${round(hsl.h ?? 0)} ${round((hsl.s ?? 0) * 100)}% ${round((hsl.l ?? 0) * 100)}%)`,
    oklch: `oklch(${round(lch.l, 3)} ${round(lch.c, 3)} ${round(lch.h ?? 0, 1)})`,
    oklab: `oklab(${round(lab.l, 3)} ${round(lab.a, 3)} ${round(lab.b, 3)})`,
  };
}

let namedFinder: ((color: Color | string, n?: number) => string[]) | undefined;

/** The closest CSS named color (CIEDE2000). */
export function nearestNamedColor(input: string): string | null {
  const color = parseColor(input);
  if (!color) return null;
  namedFinder ??= nearest(Object.keys(colorsNamed), differenceCiede2000());
  return namedFinder(color, 1)[0] ?? null;
}

/** WCAG 2.x contrast ratio (1 to 21), rounded to 2 decimals. 0 when a color does not parse. */
export function contrastRatio(a: string, b: string): number {
  const ca = parseColor(a);
  const cb = parseColor(b);
  if (!ca || !cb) return 0;
  return round(wcagContrast(ca, cb), 2);
}

export interface WcagGrade {
  readonly ratio: number;
  readonly aaNormal: boolean;
  readonly aaLarge: boolean;
  readonly aaaNormal: boolean;
  readonly aaaLarge: boolean;
  /** 3:1 for UI parts and graphics (WCAG 1.4.11). */
  readonly ui: boolean;
}

export function wcagGrade(fg: string, bg: string): WcagGrade {
  const ratio = contrastRatio(fg, bg);
  return {
    ratio,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3,
    aaaNormal: ratio >= 7,
    aaaLarge: ratio >= 4.5,
    ui: ratio >= 3,
  };
}

/** Black or white text, whichever has more contrast on `bg`. */
export function readableText(bg: string): '#000000' | '#ffffff' {
  return contrastRatio('#000000', bg) >= contrastRatio('#ffffff', bg) ? '#000000' : '#ffffff';
}

function oklch(input: string): Oklch | null {
  const color = parseColor(input);
  return color ? toOklch(color) : null;
}

function oklchHex(l: number, c: number, h: number): string {
  return toHex({
    mode: 'oklch',
    l: Math.min(1, Math.max(0, l)),
    c: Math.max(0, c),
    h: ((h % 360) + 360) % 360,
  });
}

export type HarmonyKind =
  | 'complementary'
  | 'analogous'
  | 'triadic'
  | 'tetradic'
  | 'split-complementary'
  | 'monochromatic';

export const HARMONY_KINDS: readonly { id: HarmonyKind; label: string }[] = [
  { id: 'complementary', label: 'Complementary' },
  { id: 'analogous', label: 'Analogous' },
  { id: 'triadic', label: 'Triadic' },
  { id: 'tetradic', label: 'Tetradic (square)' },
  { id: 'split-complementary', label: 'Split complementary' },
  { id: 'monochromatic', label: 'Monochromatic' },
];

/** A harmony palette. Hues rotate in OKLCH, so lightness stays even across the set. */
export function harmony(base: string, kind: HarmonyKind): string[] {
  const o = oklch(base);
  if (!o) return [];
  const h = o.h ?? 0;
  const at = (dh: number) => oklchHex(o.l, o.c, h + dh);
  switch (kind) {
    case 'complementary':
      return [at(0), at(180)];
    case 'analogous':
      return [at(-30), at(0), at(30)];
    case 'triadic':
      return [at(0), at(120), at(240)];
    case 'tetradic':
      return [at(0), at(90), at(180), at(270)];
    case 'split-complementary':
      return [at(0), at(150), at(210)];
    case 'monochromatic':
      return [0.92, 0.78, 0.64, 0.5, 0.36].map((l) => oklchHex(l, o.c, h));
  }
}

/** Tints toward white and shades toward black, mixed in OKLab. `count` on each side. */
export function tintsAndShades(base: string, count = 4): string[] {
  const color = parseColor(base);
  if (!color) return [];
  const toWhite = interpolate([color, '#ffffff'], 'oklab');
  const toBlack = interpolate([color, '#000000'], 'oklab');
  const out: string[] = [];
  for (let i = count; i >= 1; i -= 1) out.push(toHex(toBlack(i / (count + 1))));
  out.push(toHex(color));
  for (let i = 1; i <= count; i += 1) out.push(toHex(toWhite(i / (count + 1))));
  return out;
}

export const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
const SCALE_LIGHTNESS = [0.975, 0.935, 0.875, 0.8, 0.71, 0.62, 0.53, 0.45, 0.38, 0.3, 0.22];

/** A Tailwind-style 50 to 950 scale with the base hue and chroma, lightness spaced in OKLCH. */
export function colorScale(base: string): { step: number; hex: string }[] {
  const o = oklch(base);
  if (!o) return [];
  return SCALE_STEPS.map((step, i) => {
    const l = SCALE_LIGHTNESS[i] ?? 0.5;
    // Chroma tapers at the very light and very dark ends, where the gamut is narrow.
    const taper = 1 - Math.min(1, Math.abs(l - 0.6) * 1.4) ** 2;
    return { step, hex: oklchHex(l, o.c * (0.35 + 0.65 * taper), o.h ?? 0) };
  });
}

/** Small seeded random generator (mulberry32), so tests and shared seeds repeat. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A pleasant random palette: one hue family with an accent, lightness spread from light to dark. */
export function randomPalette(
  size: number,
  random: () => number,
  locked: readonly (string | null)[] = [],
): string[] {
  const baseHue = random() * 360;
  const out: string[] = [];
  for (let i = 0; i < size; i += 1) {
    const keep = locked[i];
    if (keep) {
      out.push(keep);
      continue;
    }
    const l = 0.92 - (0.7 * i) / Math.max(1, size - 1) + (random() - 0.5) * 0.06;
    const c = 0.04 + random() * 0.13;
    const h = baseHue + (i % 2 === 0 ? 0 : 25 + random() * 40) + (random() - 0.5) * 20;
    out.push(oklchHex(l, c, h));
  }
  return out;
}

export type GradientType = 'linear' | 'radial' | 'conic';
export type GradientSpace = 'oklch' | 'oklab' | 'srgb';

export interface GradientStop {
  readonly color: string;
  /** 0 to 100. */
  readonly pos: number;
}

export function cssGradient(
  stops: readonly GradientStop[],
  options: { readonly type: GradientType; readonly angle: number; readonly space: GradientSpace },
): string {
  const sorted = [...stops].sort((a, b) => a.pos - b.pos);
  const list = sorted.map((s) => `${s.color} ${round(s.pos)}%`).join(', ');
  const method = options.space === 'srgb' ? '' : ` in ${options.space}`;
  if (options.type === 'radial') return `radial-gradient(circle${method}, ${list})`;
  if (options.type === 'conic') return `conic-gradient(from ${round(options.angle)}deg${method}, ${list})`;
  return `linear-gradient(${round(options.angle)}deg${method}, ${list})`;
}

/** `steps` evenly spaced hex colors across the stops, mixed in the given space. */
export function gradientSamples(
  stops: readonly GradientStop[],
  steps: number,
  space: GradientSpace,
): string[] {
  const valid = stops.filter((s) => parseColor(s.color));
  if (valid.length < 2) return [];
  const sorted = [...valid].sort((a, b) => a.pos - b.pos);
  const mode = space === 'srgb' ? 'rgb' : space;
  const mix = interpolate(
    sorted.map((s) => s.color),
    mode,
  );
  return samples(Math.max(2, steps)).map((t) => toHex(mix(t)));
}

export interface ContrastFix {
  readonly hex: string;
  readonly ratio: number;
  readonly direction: 'darker' | 'lighter' | 'unchanged';
}

/**
 * The closest color to `fg` (same hue and chroma, only OKLCH lightness moves) that reaches `target`
 * contrast on `bg`. Returns null when neither direction can reach it.
 */
export function fixContrast(fg: string, bg: string, target: number): ContrastFix | null {
  const o = oklch(fg);
  const bgColor = parseColor(bg);
  if (!o || !bgColor) return null;
  const current = contrastRatio(fg, bg);
  if (current >= target) return { hex: normalizeHex(fg) ?? fg, ratio: current, direction: 'unchanged' };
  const hue = o.h ?? 0;
  const passes = (l: number): boolean => contrastRatio(oklchHex(l, o.c, hue), bg) >= target;

  const candidates: ContrastFix[] = [];
  for (const direction of ['darker', 'lighter'] as const) {
    const extreme = direction === 'darker' ? 0 : 1;
    if (!passes(extreme)) continue;
    // Binary search between the extreme (passes) and the current lightness (fails).
    let good = extreme;
    let bad = o.l;
    for (let i = 0; i < 24; i += 1) {
      const mid = (good + bad) / 2;
      if (passes(mid)) good = mid;
      else bad = mid;
    }
    const hex = oklchHex(good, o.c, hue);
    candidates.push({ hex, ratio: contrastRatio(hex, bg), direction });
  }
  if (candidates.length === 0) return null;
  const distance = (c: ContrastFix) => Math.abs((oklch(c.hex)?.l ?? 0) - o.l);
  return candidates.sort((a, b) => distance(a) - distance(b))[0] ?? null;
}

export function paletteToCss(colors: readonly string[], prefix = 'color'): string {
  return [':root {', ...colors.map((c, i) => `  --${prefix}-${i + 1}: ${c};`), '}', ''].join('\n');
}
