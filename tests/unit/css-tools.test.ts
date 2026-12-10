import { describe, expect, it } from 'vitest';
import {
  blobRadiusCss,
  fluidClamp,
  radiusCss,
  shadowCss,
  shadowLayerCss,
  smoothShadow,
  typeScale,
  typeScaleCss,
} from '@/lib/css-tools';

describe('type scale', () => {
  it('multiplies by the ratio for each step', () => {
    const steps = typeScale(16, 1.25, 2, 1);
    expect(steps.map((s) => s.name)).toEqual(['xl', 'lg', 'base', 'sm']);
    expect(steps.map((s) => s.px)).toEqual([25, 20, 16, 12.8]);
    expect(steps[2]?.rem).toBe(1);
  });

  it('writes rem variables', () => {
    expect(typeScaleCss(typeScale(16, 1.5, 1, 0))).toBe(
      ':root {\n  --text-lg: 1.5rem;\n  --text-base: 1rem;\n}\n',
    );
  });

  it('makes a clamp that hits both ends', () => {
    // 16 px at 360 px wide, 20 px at 1280 px wide.
    const css = fluidClamp(16, 20);
    expect(css).toBe('clamp(1rem, 0.9022rem + 0.4348vw, 1.25rem)');
    const slope = 0.4348 / 100;
    expect(0.9022 * 16 + slope * 360 * 1).toBeCloseTo(16, 0);
    expect(0.9022 * 16 + slope * 1280).toBeCloseTo(20, 0);
  });

  it('writes fluid variables when asked', () => {
    expect(typeScaleCss(typeScale(16, 1.25, 0, 0), { maxBase: 20, maxRatio: 1.25 })).toContain(
      '--text-base: clamp(1rem,',
    );
  });
});

describe('box shadow', () => {
  it('writes one layer with an rgb alpha color', () => {
    expect(
      shadowLayerCss({ x: 0, y: 4, blur: 8, spread: 0, color: '#000000', alpha: 0.25, inset: false }),
    ).toBe('0px 4px 8px 0px rgb(0 0 0 / 0.25)');
    expect(shadowLayerCss({ x: 1, y: 1, blur: 0, spread: 2, color: '#ff0000', alpha: 1, inset: true })).toBe(
      'inset 1px 1px 0px 2px rgb(255 0 0 / 1)',
    );
  });

  it('returns none for no layers', () => {
    expect(shadowCss([])).toBe('none');
  });

  it('doubles offsets in a smooth shadow and ends at the distance', () => {
    const layers = smoothShadow(4, 32, 0.2);
    expect(layers).toHaveLength(4);
    expect(layers.map((l) => l.y)).toEqual([4, 8, 16, 32]);
    expect(layers.map((l) => l.blur)).toEqual([8, 16, 32, 64]);
    expect(shadowCss(layers).split('), ')).toHaveLength(4);
  });
});

describe('border radius', () => {
  it('writes the shortest shorthand', () => {
    expect(radiusCss({ topLeft: 8, topRight: 8, bottomRight: 8, bottomLeft: 8 }, 'px')).toBe('8px');
    expect(radiusCss({ topLeft: 8, topRight: 0, bottomRight: 8, bottomLeft: 0 }, 'px')).toBe('8px 0');
    expect(radiusCss({ topLeft: 1, topRight: 2, bottomRight: 3, bottomLeft: 2 }, 'rem')).toBe(
      '1rem 2rem 3rem',
    );
    expect(radiusCss({ topLeft: 1, topRight: 2, bottomRight: 3, bottomLeft: 4 }, '%')).toBe('1% 2% 3% 4%');
  });

  it('writes elliptical blob radii with a slash', () => {
    const h = { topLeft: 60, topRight: 40, bottomRight: 30, bottomLeft: 70 };
    const v = { topLeft: 30, topRight: 30, bottomRight: 70, bottomLeft: 70 };
    expect(blobRadiusCss(h, v)).toBe('60% 40% 30% 70% / 30% 30% 70% 70%');
    expect(blobRadiusCss(h, h)).toBe('60% 40% 30% 70%');
  });
});
