import { describe, expect, it } from 'vitest';
import { contrastRatio } from '@/lib/color/core';
import { accessiblePairs, extractHexColors, paletteFromWords } from '@/lib/color/words';
import { buildIco, HTML_SNIPPET, pngFileName, readIcoDirectory, webManifest } from '@/lib/favicon';
import { FONT_PAIRS, googleFontsUrl, pairCss } from '@/lib/fonts';
import { relatedTools, TOOL_GROUPS, TOOLS } from '@/lib/tools';

describe('palette from words (no AI)', () => {
  it('is deterministic and matches keywords', () => {
    const a = paletteFromWords('calm ocean tech startup');
    const b = paletteFromWords('calm ocean tech startup');
    expect(a).toEqual(b);
    expect(a.matched).toContain('ocean');
    expect(a.colors).toHaveLength(5);
  });

  it('gives a readable surface and ink pair', () => {
    for (const brief of ['rustic coffee bakery', 'neon gaming party', 'something unusual xyz']) {
      const { colors } = paletteFromWords(brief);
      expect(contrastRatio(colors[3] ?? '', colors[4] ?? '')).toBeGreaterThanOrEqual(7);
    }
  });

  it('extracts unique hex colors from free text', () => {
    expect(extractHexColors('Primary #1A56FF, secondary #fff and again #1a56ff; bad #12')).toEqual([
      '#1a56ff',
      '#ffffff',
    ]);
  });

  it('lists accessible pairs best first', () => {
    const pairs = accessiblePairs(['#000000', '#ffffff', '#777777']);
    expect(pairs[0]?.ratio).toBe(21);
    expect(pairs.every((p) => p.ratio >= 4.5)).toBe(true);
  });
});

describe('font pairs', () => {
  it('has unique ids and Devanagari options', () => {
    const ids = new Set(FONT_PAIRS.map((p) => p.id));
    expect(ids.size).toBe(FONT_PAIRS.length);
    expect(FONT_PAIRS.filter((p) => p.mood === 'indian').length).toBeGreaterThanOrEqual(3);
  });

  it('builds a Google Fonts CSS2 URL', () => {
    const pair = FONT_PAIRS.find((p) => p.id === 'inter-source-serif');
    expect(pair).toBeDefined();
    if (!pair) return;
    expect(googleFontsUrl([pair])).toBe(
      'https://fonts.googleapis.com/css2?family=Inter:wght@700&family=Source+Serif+4:wght@400;700&display=swap',
    );
    expect(pairCss(pair)).toContain("--font-heading: 'Inter'");
  });
});

describe('favicon package', () => {
  it('writes a valid ICO directory', () => {
    const a = new Uint8Array([1, 2, 3]);
    const b = new Uint8Array([4, 5, 6, 7]);
    const ico = buildIco([
      { size: 16, data: a },
      { size: 256, data: b },
    ]);
    expect(ico.length).toBe(6 + 32 + 7);
    const dir = readIcoDirectory(ico);
    expect(dir).toEqual([
      { width: 16, height: 16, bytes: 3, offset: 38 },
      { width: 256, height: 256, bytes: 4, offset: 41 },
    ]);
    expect([...ico.slice(38)]).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('rejects non-ICO bytes', () => {
    expect(() => readIcoDirectory(new Uint8Array(6))).toThrow('Not an ICO file');
  });

  it('names files and writes the manifest and tags', () => {
    expect(pngFileName(180)).toBe('apple-touch-icon.png');
    expect(pngFileName(512)).toBe('icon-512.png');
    expect(pngFileName(32)).toBe('favicon-32.png');
    expect(JSON.parse(webManifest('My Site', '#000000', '#ffffff')).icons).toHaveLength(2);
    expect(HTML_SNIPPET).toContain('apple-touch-icon');
  });
});

describe('tool registry', () => {
  it('has 13 tools with unique slugs in known groups and full SEO copy', () => {
    expect(TOOLS).toHaveLength(13);
    expect(new Set(TOOLS.map((t) => t.slug)).size).toBe(13);
    const groups = new Set(TOOL_GROUPS.map((g) => g.id));
    for (const tool of TOOLS) {
      expect(groups.has(tool.group)).toBe(true);
      expect(tool.steps.length).toBeGreaterThanOrEqual(3);
      expect(tool.faqs.length).toBeGreaterThanOrEqual(3);
      expect(tool.description.length).toBeLessThanOrEqual(200);
    }
  });

  it('suggests related tools from the same group first', () => {
    const related = relatedTools('contrast', 3);
    expect(related[0]?.slug).toBe('color-blind');
    expect(related.some((t) => t.slug === 'contrast')).toBe(false);
  });
});
