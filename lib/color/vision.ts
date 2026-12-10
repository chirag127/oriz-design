// Color vision deficiency simulation. Machado, Oliveira and Fernandes (2009) matrices at severity 1.0,
// applied in linear sRGB. Achromatopsia uses Rec. 709 luminance. Pure functions, no DOM.

export type VisionType = 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

export const VISION_TYPES: readonly { id: VisionType; label: string; note: string }[] = [
  { id: 'protanopia', label: 'Protanopia', note: 'No red cones. Reds look dark and close to greens.' },
  {
    id: 'deuteranopia',
    label: 'Deuteranopia',
    note: 'No green cones. The most common type: reds and greens merge.',
  },
  {
    id: 'tritanopia',
    label: 'Tritanopia',
    note: 'No blue cones. Blues and greens merge, yellows look pink.',
  },
  { id: 'achromatopsia', label: 'Achromatopsia', note: 'No color vision. Only lightness is left.' },
];

type Matrix = readonly [number, number, number, number, number, number, number, number, number];

const MATRICES: Record<Exclude<VisionType, 'achromatopsia'>, Matrix> = {
  protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
};

export function srgbToLinear(v: number): number {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function linearToSrgb(v: number): number {
  const c = Math.min(1, Math.max(0, v));
  const s = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
  return Math.round(s * 255);
}

const LINEAR = Array.from({ length: 256 }, (_, i) => srgbToLinear(i));

function lin(v: number): number {
  return LINEAR[v] ?? srgbToLinear(v);
}

/** Simulates one sRGB pixel (0 to 255 per channel). */
export function simulateRgb(r: number, g: number, b: number, type: VisionType): [number, number, number] {
  const lr = lin(r);
  const lg = lin(g);
  const lb = lin(b);
  if (type === 'achromatopsia') {
    const y = linearToSrgb(0.2126 * lr + 0.7152 * lg + 0.0722 * lb);
    return [y, y, y];
  }
  const m = MATRICES[type];
  return [
    linearToSrgb(m[0] * lr + m[1] * lg + m[2] * lb),
    linearToSrgb(m[3] * lr + m[4] * lg + m[5] * lb),
    linearToSrgb(m[6] * lr + m[7] * lg + m[8] * lb),
  ];
}

export function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m?.[1]) return null;
  const n = Number.parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b]
    .map((v) =>
      Math.min(255, Math.max(0, Math.round(v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

export function simulateHex(hex: string, type: VisionType): string | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  return rgbToHex(...simulateRgb(rgb[0], rgb[1], rgb[2], type));
}

/** Simulates RGBA image bytes in place (for example `ImageData.data`). Alpha is kept. */
export function simulatePixels(data: Uint8ClampedArray, type: VisionType): void {
  for (let i = 0; i + 3 < data.length; i += 4) {
    const [r, g, b] = simulateRgb(data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0, type);
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }
}
