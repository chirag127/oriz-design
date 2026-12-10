import { describe, expect, it } from 'vitest';
import {
  colorScale,
  contrastRatio,
  cssGradient,
  fixContrast,
  formatAll,
  gradientSamples,
  harmony,
  nearestNamedColor,
  normalizeHex,
  paletteToCss,
  randomPalette,
  readableText,
  SCALE_STEPS,
  seededRandom,
  tintsAndShades,
  wcagGrade,
} from '@/lib/color/core';

describe('parsing and formats', () => {
  it('normalizes hex, short hex, bare hex and named colors', () => {
    expect(normalizeHex('#FF0000')).toBe('#ff0000');
    expect(normalizeHex('#f00')).toBe('#ff0000');
    expect(normalizeHex('00ff00')).toBe('#00ff00');
    expect(normalizeHex('rebeccapurple')).toBe('#663399');
    expect(normalizeHex('rgb(0 0 255)')).toBe('#0000ff');
    expect(normalizeHex('not a color')).toBeNull();
    expect(normalizeHex('')).toBeNull();
  });

  it('formats one color in five models', () => {
    const f = formatAll('#ff0000');
    expect(f?.hex).toBe('#ff0000');
    expect(f?.rgb).toBe('rgb(255 0 0)');
    expect(f?.hsl).toBe('hsl(0 100% 50%)');
    expect(f?.oklch).toMatch(/^oklch\(0\.628 0\.258 29\.\d\)$/);
    expect(f?.oklab).toMatch(/^oklab\(0\.628 0\.22\d 0\.12\d\)$/);
    expect(formatAll('nope')).toBeNull();
  });

  it('maps out-of-gamut OKLCH into sRGB', () => {
    const hex = normalizeHex('oklch(0.7 0.4 150)');
    expect(hex).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('finds the nearest CSS named color', () => {
    expect(nearestNamedColor('#ff0001')).toBe('red');
    expect(nearestNamedColor('#fefefe')).toBe('white');
  });
});

describe('WCAG contrast', () => {
  it('computes the known black-white and gray ratios', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBe(21);
    expect(contrastRatio('#ffffff', '#ffffff')).toBe(1);
    expect(contrastRatio('#777777', '#ffffff')).toBe(4.48);
    expect(contrastRatio('not-a-color', '#ffffff')).toBe(0);
  });

  it('grades AA and AAA thresholds', () => {
    const g = wcagGrade('#767676', '#ffffff');
    expect(g.ratio).toBe(4.54);
    expect(g.aaNormal).toBe(true);
    expect(g.aaaNormal).toBe(false);
    expect(g.ui).toBe(true);
  });

  it('picks readable text', () => {
    expect(readableText('#ffffff')).toBe('#000000');
    expect(readableText('#111111')).toBe('#ffffff');
  });

  it('fixes a failing pair by moving lightness only', () => {
    const fix = fixContrast('#94a3b8', '#ffffff', 4.5);
    expect(fix).not.toBeNull();
    expect(fix?.direction).toBe('darker');
    expect(fix?.ratio).toBeGreaterThanOrEqual(4.5);
    expect(fix?.ratio).toBeLessThan(4.8);
  });

  it('lightens text on a dark background', () => {
    const fix = fixContrast('#334155', '#0f172a', 7);
    expect(fix?.direction).toBe('lighter');
    expect(fix?.ratio).toBeGreaterThanOrEqual(7);
  });

  it('reports unchanged when the pair passes already', () => {
    expect(fixContrast('#000000', '#ffffff', 7)?.direction).toBe('unchanged');
  });

  it('returns null when no lightness can reach the target', () => {
    expect(fixContrast('#808080', '#808080', 21)).toBeNull();
  });
});

describe('palettes', () => {
  it('builds harmonies of the expected sizes', () => {
    expect(harmony('#2563eb', 'complementary')).toHaveLength(2);
    expect(harmony('#2563eb', 'triadic')).toHaveLength(3);
    expect(harmony('#2563eb', 'tetradic')).toHaveLength(4);
    expect(harmony('#2563eb', 'monochromatic')).toHaveLength(5);
    expect(harmony('not-a-color', 'triadic')).toEqual([]);
  });

  it('keeps the base as the first harmony color', () => {
    expect(harmony('#2563eb', 'analogous')[1]).toBe('#2563eb');
  });

  it('makes tints and shades around the base', () => {
    const ramp = tintsAndShades('#2563eb', 4);
    expect(ramp).toHaveLength(9);
    expect(ramp[4]).toBe('#2563eb');
    expect(contrastRatio(ramp[0] ?? '', '#000000')).toBeLessThan(contrastRatio(ramp[8] ?? '', '#000000'));
  });

  it('makes an 11-step scale that gets darker', () => {
    const scale = colorScale('#2563eb');
    expect(scale.map((s) => s.step)).toEqual([...SCALE_STEPS]);
    const onWhite = scale.map((s) => contrastRatio(s.hex, '#ffffff'));
    for (let i = 1; i < onWhite.length; i += 1) expect(onWhite[i]).toBeGreaterThan(onWhite[i - 1] ?? 0);
  });

  it('repeats random palettes for a seed and keeps locks', () => {
    const a = randomPalette(5, seededRandom(7));
    const b = randomPalette(5, seededRandom(7));
    expect(a).toEqual(b);
    const locked = randomPalette(5, seededRandom(8), [null, '#123456', null, null, null]);
    expect(locked[1]).toBe('#123456');
  });

  it('writes CSS custom properties', () => {
    expect(paletteToCss(['#000000', '#ffffff'], 'p')).toBe(
      ':root {\n  --p-1: #000000;\n  --p-2: #ffffff;\n}\n',
    );
  });
});

describe('gradients', () => {
  const stops = [
    { color: '#ff0000', pos: 100 },
    { color: '#0000ff', pos: 0 },
  ];

  it('sorts stops and writes each gradient type', () => {
    expect(cssGradient(stops, { type: 'linear', angle: 90, space: 'oklch' })).toBe(
      'linear-gradient(90deg in oklch, #0000ff 0%, #ff0000 100%)',
    );
    expect(cssGradient(stops, { type: 'radial', angle: 0, space: 'srgb' })).toBe(
      'radial-gradient(circle, #0000ff 0%, #ff0000 100%)',
    );
    expect(cssGradient(stops, { type: 'conic', angle: 45, space: 'oklab' })).toBe(
      'conic-gradient(from 45deg in oklab, #0000ff 0%, #ff0000 100%)',
    );
  });

  it('samples from first to last stop', () => {
    const s = gradientSamples(stops, 5, 'srgb');
    expect(s).toHaveLength(5);
    expect(s[0]).toBe('#0000ff');
    expect(s[4]).toBe('#ff0000');
    expect(gradientSamples([{ color: '#fff', pos: 0 }], 4, 'oklch')).toEqual([]);
  });
});
