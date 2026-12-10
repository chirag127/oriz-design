// Palette from an image: k-means++ clustering in OKLab (perceptual distance). Pure functions, no DOM.
import { seededRandom } from './core';
import { rgbToHex } from './vision';

export type Lab = readonly [number, number, number];

function toLinear(v: number): number {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function toGamma(v: number): number {
  const c = Math.min(1, Math.max(0, v));
  return 255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
}

/** sRGB (0 to 255) to OKLab (Björn Ottosson, 2020). */
export function rgbToOklab(r: number, g: number, b: number): Lab {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function oklabToRgb([L, a, b]: Lab): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

/** Up to `max` opaque pixels from RGBA bytes, taken at an even stride, as OKLab points. */
export function samplePixels(data: Uint8ClampedArray, max = 12_000): Lab[] {
  const pixels = Math.floor(data.length / 4);
  const stride = Math.max(1, Math.floor(pixels / max));
  const out: Lab[] = [];
  for (let p = 0; p < pixels; p += stride) {
    const i = p * 4;
    if ((data[i + 3] ?? 0) < 128) continue;
    out.push(rgbToOklab(data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0));
  }
  return out;
}

function dist2(a: Lab, b: Lab): number {
  return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
}

export interface Cluster {
  readonly hex: string;
  /** Share of the sampled pixels, 0 to 1. */
  readonly share: number;
}

/** k-means++ with a fixed seed, so the same image always gives the same palette. Largest cluster first. */
export function kmeans(points: readonly Lab[], k: number, seed = 1, iterations = 20): Cluster[] {
  if (points.length === 0 || k < 1) return [];
  const random = seededRandom(seed);
  const first = points[Math.floor(random() * points.length)] ?? points[0];
  if (!first) return [];
  const centers: Lab[] = [first];
  const nearestD = points.map((p) => dist2(p, first));
  while (centers.length < Math.min(k, points.length)) {
    const total = nearestD.reduce((s, d) => s + d, 0);
    if (total === 0) break;
    let pick = random() * total;
    let index = 0;
    for (; index < nearestD.length - 1; index += 1) {
      pick -= nearestD[index] ?? 0;
      if (pick <= 0) break;
    }
    const center = points[index];
    if (!center) break;
    centers.push(center);
    points.forEach((p, i) => {
      nearestD[i] = Math.min(nearestD[i] ?? Number.POSITIVE_INFINITY, dist2(p, center));
    });
  }

  const assign = new Int32Array(points.length);
  for (let iter = 0; iter < iterations; iter += 1) {
    let moved = false;
    points.forEach((p, i) => {
      let best = 0;
      let bestD = Number.POSITIVE_INFINITY;
      centers.forEach((c, j) => {
        const d = dist2(p, c);
        if (d < bestD) {
          bestD = d;
          best = j;
        }
      });
      if (assign[i] !== best) moved = true;
      assign[i] = best;
    });
    const sums = centers.map(() => [0, 0, 0, 0]);
    points.forEach((p, i) => {
      const s = sums[assign[i] ?? 0];
      if (!s) return;
      s[0] = (s[0] ?? 0) + p[0];
      s[1] = (s[1] ?? 0) + p[1];
      s[2] = (s[2] ?? 0) + p[2];
      s[3] = (s[3] ?? 0) + 1;
    });
    sums.forEach((s, j) => {
      const n = s[3] ?? 0;
      if (n > 0) centers[j] = [(s[0] ?? 0) / n, (s[1] ?? 0) / n, (s[2] ?? 0) / n];
    });
    if (!moved && iter > 0) break;
  }

  const counts = centers.map(() => 0);
  for (const a of assign) counts[a] = (counts[a] ?? 0) + 1;
  return centers
    .map((c, j) => ({ hex: rgbToHex(...oklabToRgb(c)), share: (counts[j] ?? 0) / points.length }))
    .filter((c) => c.share > 0)
    .sort((a, b) => b.share - a.share);
}
