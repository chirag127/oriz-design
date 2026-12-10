// Type scale, box shadow and border radius generators. Pure functions, no DOM.

export const SCALE_RATIOS: readonly { value: number; label: string }[] = [
  { value: 1.067, label: 'Minor second (1.067)' },
  { value: 1.125, label: 'Major second (1.125)' },
  { value: 1.2, label: 'Minor third (1.2)' },
  { value: 1.25, label: 'Major third (1.25)' },
  { value: 1.333, label: 'Perfect fourth (1.333)' },
  { value: Math.SQRT2, label: 'Augmented fourth (1.414)' },
  { value: 1.5, label: 'Perfect fifth (1.5)' },
  { value: 1.618, label: 'Golden ratio (1.618)' },
];

export const STEP_NAMES: Record<number, string> = {
  [-2]: 'xs',
  [-1]: 'sm',
  0: 'base',
  1: 'lg',
  2: 'xl',
  3: '2xl',
  4: '3xl',
  5: '4xl',
  6: '5xl',
  7: '6xl',
};

function round(n: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export interface ScaleStep {
  readonly step: number;
  readonly name: string;
  readonly px: number;
  readonly rem: number;
}

/** A modular type scale: base * ratio^step, from -down to +up. */
export function typeScale(basePx: number, ratio: number, up: number, down: number): ScaleStep[] {
  const out: ScaleStep[] = [];
  for (let step = up; step >= -down; step -= 1) {
    const px = basePx * ratio ** step;
    out.push({ step, name: STEP_NAMES[step] ?? `step-${step}`, px: round(px, 2), rem: round(px / 16, 4) });
  }
  return out;
}

/**
 * CSS clamp() that grows linearly from `minPx` at `minVw` to `maxPx` at `maxVw` viewport width.
 * Values are in rem (16 px) with a vw slope.
 */
export function fluidClamp(minPx: number, maxPx: number, minVw = 360, maxVw = 1280): string {
  const slope = (maxPx - minPx) / (maxVw - minVw);
  const intercept = minPx - slope * minVw;
  const lo = Math.min(minPx, maxPx);
  const hi = Math.max(minPx, maxPx);
  return `clamp(${round(lo / 16, 4)}rem, ${round(intercept / 16, 4)}rem + ${round(slope * 100, 4)}vw, ${round(hi / 16, 4)}rem)`;
}

export function typeScaleCss(
  steps: readonly ScaleStep[],
  fluid?: { readonly maxBase: number; readonly maxRatio: number },
): string {
  const lines = steps.map((s) => {
    if (!fluid) return `  --text-${s.name}: ${s.rem}rem;`;
    const maxPx = fluid.maxBase * fluid.maxRatio ** s.step;
    return `  --text-${s.name}: ${fluidClamp(s.px, maxPx)};`;
  });
  return [':root {', ...lines, '}', ''].join('\n');
}

export interface ShadowLayer {
  readonly x: number;
  readonly y: number;
  readonly blur: number;
  readonly spread: number;
  /** `#rrggbb`. */
  readonly color: string;
  /** 0 to 1. */
  readonly alpha: number;
  readonly inset: boolean;
}

function hexAlpha(hex: string, alpha: number): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m?.[1]) return hex;
  const n = Number.parseInt(m[1], 16);
  return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${round(Math.min(1, Math.max(0, alpha)), 3)})`;
}

export function shadowLayerCss(layer: ShadowLayer): string {
  const parts = [
    `${layer.x}px`,
    `${layer.y}px`,
    `${layer.blur}px`,
    `${layer.spread}px`,
    hexAlpha(layer.color, layer.alpha),
  ];
  return `${layer.inset ? 'inset ' : ''}${parts.join(' ')}`;
}

export function shadowCss(layers: readonly ShadowLayer[]): string {
  return layers.length === 0 ? 'none' : layers.map(shadowLayerCss).join(', ');
}

/**
 * A soft shadow made of `count` stacked layers. Offsets and blur double each layer, and alpha is split, so the
 * shadow fades out smoothly instead of ending in a hard edge.
 */
export function smoothShadow(
  count: number,
  distance: number,
  alpha: number,
  color = '#000000',
): ShadowLayer[] {
  const n = Math.max(1, Math.round(count));
  return Array.from({ length: n }, (_, i) => {
    const f = 2 ** i / 2 ** (n - 1);
    return {
      x: 0,
      y: round(distance * f, 1),
      blur: round(distance * 2 * f, 1),
      spread: 0,
      color,
      alpha: round(alpha / n + (alpha / n) * (1 - f) * 0.5, 3),
      inset: false,
    };
  });
}

export type RadiusUnit = 'px' | 'rem' | '%';

export interface Corners {
  readonly topLeft: number;
  readonly topRight: number;
  readonly bottomRight: number;
  readonly bottomLeft: number;
}

function value(n: number, unit: RadiusUnit): string {
  return n === 0 ? '0' : `${n}${unit}`;
}

/** Shortest `border-radius` shorthand for four corners. */
export function radiusCss(c: Corners, unit: RadiusUnit): string {
  const v = [c.topLeft, c.topRight, c.bottomRight, c.bottomLeft].map((n) => value(n, unit));
  const [tl, tr, br, bl] = v as [string, string, string, string];
  if (tl === tr && tr === br && br === bl) return tl;
  if (tl === br && tr === bl) return `${tl} ${tr}`;
  if (tr === bl) return `${tl} ${tr} ${br}`;
  return `${tl} ${tr} ${br} ${bl}`;
}

/** An organic "blob" shape: 8-value elliptical radius in percent. */
export function blobRadiusCss(horizontal: Corners, vertical: Corners): string {
  const h = radiusCss(horizontal, '%');
  const v = radiusCss(vertical, '%');
  return h === v ? h : `${h} / ${v}`;
}
