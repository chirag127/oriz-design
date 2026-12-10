// Palette from a short description without AI: keywords map to hues, moods to lightness and chroma.
// Deterministic, so the same words always give the same palette. The AI assist on the brand kit page is optional.
import { contrastRatio, normalizeHex } from './core';

interface Hint {
  readonly words: readonly string[];
  readonly hue?: number;
  readonly chroma?: number;
  readonly lightness?: number;
}

const HINTS: readonly Hint[] = [
  { words: ['ocean', 'sea', 'water', 'marine', 'sky', 'calm', 'trust', 'bank', 'finance', 'tech'], hue: 235 },
  { words: ['forest', 'nature', 'green', 'eco', 'plant', 'garden', 'organic', 'health', 'fresh'], hue: 145 },
  { words: ['sun', 'summer', 'happy', 'joy', 'kids', 'child', 'toy', 'lemon', 'bright'], hue: 90 },
  { words: ['fire', 'passion', 'love', 'sale', 'food', 'spicy', 'energy', 'sport', 'bold'], hue: 28 },
  {
    words: ['coffee', 'earth', 'wood', 'leather', 'rustic', 'bakery', 'chocolate', 'craft'],
    hue: 55,
    chroma: 0.08,
  },
  { words: ['royal', 'luxury', 'magic', 'night', 'dream', 'spiritual', 'beauty', 'wine'], hue: 305 },
  { words: ['flower', 'rose', 'romance', 'wedding', 'fashion', 'pink', 'candy', 'baby'], hue: 350 },
  { words: ['mint', 'clean', 'medical', 'clinic', 'pharmacy', 'spa', 'ice', 'cool'], hue: 185 },
  { words: ['gold', 'premium', 'jewel', 'festival', 'diwali', 'saffron', 'temple'], hue: 75, chroma: 0.13 },
  { words: ['minimal', 'simple', 'modern', 'mono', 'corporate', 'law', 'serious'], chroma: 0.03 },
  { words: ['retro', 'vintage', 'muted', 'soft', 'pastel', 'gentle'], chroma: 0.06, lightness: 0.72 },
  { words: ['neon', 'vivid', 'gaming', 'game', 'party', 'loud', 'electric'], chroma: 0.22 },
  { words: ['dark', 'midnight', 'moody', 'gothic', 'mystery'], lightness: 0.42 },
];

function hashWords(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface WordsPalette {
  readonly colors: readonly string[];
  readonly matched: readonly string[];
}

function oklchHex(l: number, c: number, h: number): string {
  return normalizeHex(`oklch(${l} ${c} ${((h % 360) + 360) % 360})`) ?? '#808080';
}

/** Five colors: primary, secondary, accent, light surface and dark text. */
export function paletteFromWords(text: string): WordsPalette {
  const words: string[] = [...(text.toLowerCase().match(/[a-z]+/g) ?? [])];
  const hues: number[] = [];
  const matched: string[] = [];
  let chroma = 0.14;
  let lightness = 0.58;
  for (const hint of HINTS) {
    const hit = hint.words.find((w) => words.includes(w));
    if (!hit) continue;
    matched.push(hit);
    if (hint.hue !== undefined) hues.push(hint.hue);
    if (hint.chroma !== undefined) chroma = hint.chroma;
    if (hint.lightness !== undefined) lightness = hint.lightness;
  }
  const hue = hues[0] ?? hashWords(words.join(' ')) % 360;
  const second = hues[1] ?? hue + 35;
  const accent = hue + 180;
  return {
    matched,
    colors: [
      oklchHex(lightness, chroma, hue),
      oklchHex(Math.min(0.85, lightness + 0.12), chroma * 0.8, second),
      oklchHex(0.7, Math.max(0.1, chroma), accent),
      oklchHex(0.97, 0.012, hue),
      oklchHex(0.22, 0.03, hue),
    ],
  };
}

/** Every `#rgb` or `#rrggbb` value in free text (for example an AI answer), normalized and unique. */
export function extractHexColors(text: string, max = 8): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi)) {
    const hex = normalizeHex(m[0]);
    if (hex && !out.includes(hex)) out.push(hex);
    if (out.length >= max) break;
  }
  return out;
}

export interface PalettePair {
  readonly fg: string;
  readonly bg: string;
  readonly ratio: number;
}

/** Every ordered pair of palette colors with at least `min` contrast, best first. */
export function accessiblePairs(colors: readonly string[], min = 4.5): PalettePair[] {
  const out: PalettePair[] = [];
  for (const fg of colors) {
    for (const bg of colors) {
      if (fg === bg) continue;
      const ratio = contrastRatio(fg, bg);
      if (ratio >= min) out.push({ fg, bg, ratio });
    }
  }
  return out.sort((a, b) => b.ratio - a.ratio);
}
