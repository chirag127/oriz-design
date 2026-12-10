import { describe, expect, it } from 'vitest';
import { kmeans, oklabToRgb, rgbToOklab, samplePixels } from '@/lib/color/kmeans';
import { hexToRgb, rgbToHex, simulateHex, simulatePixels, simulateRgb } from '@/lib/color/vision';

describe('color vision simulation', () => {
  it('keeps black and white unchanged', () => {
    for (const type of ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'] as const) {
      expect(simulateHex('#000000', type)).toBe('#000000');
      expect(simulateHex('#ffffff', type)).toBe('#ffffff');
    }
  });

  it('makes red and green close for deuteranopia', () => {
    const red = hexToRgb(simulateHex('#ff0000', 'deuteranopia') ?? '') ?? [0, 0, 0];
    const green = hexToRgb(simulateHex('#00ff00', 'deuteranopia') ?? '') ?? [0, 0, 0];
    // Both become yellow-brown: red channel dominates blue in both.
    expect(red[0]).toBeGreaterThan(red[2]);
    expect(green[0]).toBeGreaterThan(green[2]);
  });

  it('turns colors gray for achromatopsia', () => {
    const [r, g, b] = simulateRgb(37, 99, 235, 'achromatopsia');
    expect(r).toBe(g);
    expect(g).toBe(b);
  });

  it('simulates pixel arrays in place and keeps alpha', () => {
    const data = new Uint8ClampedArray([255, 0, 0, 128, 0, 0, 255, 255]);
    simulatePixels(data, 'achromatopsia');
    expect(data[3]).toBe(128);
    expect(data[0]).toBe(data[1]);
    expect(data[7]).toBe(255);
  });

  it('round-trips hex helpers', () => {
    expect(rgbToHex(1, 2, 255)).toBe('#0102ff');
    expect(hexToRgb('#0102ff')).toEqual([1, 2, 255]);
    expect(hexToRgb('#abc')).toBeNull();
    expect(simulateHex('nope', 'protanopia')).toBeNull();
  });
});

describe('k-means palette', () => {
  it('round-trips sRGB through OKLab', () => {
    const [r, g, b] = oklabToRgb(rgbToOklab(37, 99, 235));
    expect(Math.round(r)).toBe(37);
    expect(Math.round(g)).toBe(99);
    expect(Math.round(b)).toBe(235);
  });

  function image(colors: readonly [number, number, number][], each: number): Uint8ClampedArray {
    const data = new Uint8ClampedArray(colors.length * each * 4);
    let i = 0;
    for (const [r, g, b] of colors) {
      for (let n = 0; n < each; n += 1) {
        data.set([r, g, b, 255], i);
        i += 4;
      }
    }
    return data;
  }

  it('finds the exact colors of a two-color image', () => {
    const points = samplePixels(
      image(
        [
          [255, 0, 0],
          [0, 0, 255],
        ],
        500,
      ),
    );
    const clusters = kmeans(points, 2);
    expect(clusters.map((c) => c.hex).sort()).toEqual(['#0000ff', '#ff0000']);
    expect(clusters[0]?.share).toBeCloseTo(0.5, 2);
  });

  it('orders clusters by share and is repeatable', () => {
    const data = image(
      [
        [0, 128, 0],
        [0, 128, 0],
        [0, 128, 0],
        [250, 250, 250],
      ],
      200,
    );
    const a = kmeans(samplePixels(data), 2);
    const b = kmeans(samplePixels(data), 2);
    expect(a).toEqual(b);
    expect(a[0]?.hex).toBe('#008000');
    expect(a[0]?.share).toBeCloseTo(0.75, 2);
  });

  it('skips transparent pixels and handles empty input', () => {
    const data = new Uint8ClampedArray([255, 0, 0, 0, 0, 0, 255, 255]);
    expect(samplePixels(data)).toHaveLength(1);
    expect(kmeans([], 3)).toEqual([]);
  });
});
