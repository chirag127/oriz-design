'use client';

import {
  AiAssist,
  createAiSettingsStore,
  createSettingsClient,
  privacyFor,
  useAiSettings,
} from '@chirag127/ai-settings';
import { AI_THIRD_PARTY_NOTICE } from '@chirag127/oz-ai';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { normalizeHex, readableText } from '@/lib/color/core';
import { accessiblePairs, extractHexColors, paletteFromWords } from '@/lib/color/words';
import { FONT_PAIRS, type FontPair } from '@/lib/fonts';
import { CodeBlock } from '../shared';

const ROLES = ['Primary', 'Secondary', 'Accent', 'Surface', 'Ink'] as const;

/**
 * The only AI feature in this app. A brand brief is not personal data, so there is no privacy floor: the user's
 * per-feature choice on oriz.in/settings/ decides, and the default chain (gpt4free first) answers.
 */
export const BRAND_PALETTE_FEATURE = {
  id: 'design-brand-palette',
  label: 'Brand kit palette ideas',
} as const;

const EXAMPLES = [
  'calm ocean finance app for students',
  'rustic coffee bakery with warm wood',
  'bold electric indie game studio',
  'fresh organic garden pharmacy',
];

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'brand'
  );
}

export function BrandKitTool() {
  const [brandName, setBrandName] = useState('Harbor Note');
  const [brief, setBrief] = useState('calm ocean finance app for students');
  const [colors, setColors] = useState<string[]>(() => [
    ...paletteFromWords('calm ocean finance app for students').colors,
  ]);
  const [matched, setMatched] = useState<readonly string[]>(
    () => paletteFromWords('calm ocean finance app for students').matched,
  );
  const [fontId, setFontId] = useState<string>(FONT_PAIRS[0]?.id ?? 'inter-source-serif');
  const [aiRaw, setAiRaw] = useState('');
  const [exportFormat, setExportFormat] = useState<'css' | 'json'>('css');

  const store = useMemo(() => createAiSettingsStore(), []);
  const client = useMemo(() => createSettingsClient(store), [store]);
  useEffect(() => () => client.dispose(), [client]);
  const aiSettings = useAiSettings(store);
  const aiPrivacy = privacyFor(aiSettings, BRAND_PALETTE_FEATURE.id);

  const fontPair: FontPair = FONT_PAIRS.find((p) => p.id === fontId) ?? (FONT_PAIRS[0] as FontPair);

  const pairs = useMemo(() => accessiblePairs(colors, 4.5).slice(0, 6), [colors]);

  const generateLocal = (text: string) => {
    const result = paletteFromWords(text);
    setColors([...result.colors]);
    setMatched(result.matched);
    setAiRaw('');
  };

  const handleAiFill = (text: string) => {
    setAiRaw(text);
    const extracted = extractHexColors(text, 5);
    if (extracted.length >= 3) {
      setColors((prev) => ROLES.map((_, i) => extracted[i] ?? prev[i] ?? '#808080'));
      setMatched([]);
    }
  };

  const updateColor = (index: number, next: string) => {
    const hex = normalizeHex(next);
    setColors((prev) => prev.map((c, i) => (i === index ? (hex ?? next) : c)));
  };

  const tokensCode = useMemo(() => {
    const safeName = brandName.trim() || 'Your Brand';
    if (exportFormat === 'css') {
      const lines = ROLES.map(
        (role, i) => `  --color-${slugify(role)}: ${normalizeHex(colors[i] ?? '') ?? '#808080'};`,
      );
      return [
        `/* ${safeName} design tokens */`,
        ':root {',
        ...lines,
        `  --font-heading: '${fontPair.heading}', ui-serif, Georgia, serif;`,
        `  --font-body: '${fontPair.body}', ui-sans-serif, system-ui, sans-serif;`,
        '}',
        '',
      ].join('\n');
    }
    const colorMap = Object.fromEntries(
      ROLES.map((role, i) => [slugify(role), normalizeHex(colors[i] ?? '') ?? '#808080']),
    );
    return `${JSON.stringify(
      {
        brand: safeName,
        brief: brief.trim(),
        colors: colorMap,
        fonts: { heading: fontPair.heading, body: fontPair.body },
      },
      null,
      2,
    )}\n`;
  }, [brandName, brief, colors, exportFormat, fontPair]);

  const primary = normalizeHex(colors[0] ?? '') ?? '#2563eb';
  const surface = normalizeHex(colors[3] ?? '') ?? '#f8fafc';
  const ink = normalizeHex(colors[4] ?? '') ?? '#0f172a';

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Describe your brand</CardTitle>
          <CardDescription>
            Works offline using keyword rules. Optional AI assist asks the provider chosen in your Oriz AI
            settings and checks contrast in your browser.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="bk-name">Brand name</Label>
              <Input id="bk-name" value={brandName} onChange={(e) => setBrandName(e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="bk-font">Font pair</Label>
              <NativeSelect id="bk-font" value={fontId} onChange={(e) => setFontId(e.target.value)}>
                {FONT_PAIRS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.heading} + {p.body} ({p.mood})
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="bk-brief">Short description</Label>
            <Textarea
              id="bk-brief"
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="e.g. calm ocean finance app for students"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" onClick={() => generateLocal(brief)}>
              Build palette (offline)
            </Button>
            <AiAssist
              client={client}
              label="AI assist: suggest 5 hex colors"
              instruction="Suggest a cohesive 5-color brand palette for this brief: Primary, Secondary, Accent, Light Surface, Dark Ink. Reply only with 5 lowercase #rrggbb hex codes separated by commas."
              value={brief}
              onFill={handleAiFill}
              privacy={aiPrivacy}
            />
          </div>

          <p className="text-xs text-muted-foreground">{AI_THIRD_PARTY_NOTICE}</p>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">Examples:</span>
            {EXAMPLES.map((ex) => (
              <Button
                key={ex}
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setBrief(ex);
                  generateLocal(ex);
                }}
              >
                {ex}
              </Button>
            ))}
          </div>

          {matched.length > 0 && (
            <p className="text-xs text-muted-foreground">Matched offline keywords: {matched.join(', ')}.</p>
          )}
          {aiRaw && <p className="font-mono text-xs text-muted-foreground">AI reply: {aiRaw}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Palette</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-5" data-testid="brand-palette">
            {ROLES.map((role, i) => {
              const hex = normalizeHex(colors[i] ?? '') ?? '#808080';
              return (
                <div key={role} className="overflow-hidden rounded-lg border border-border">
                  <div
                    style={{ backgroundColor: hex, color: readableText(hex) }}
                    className="flex min-h-20 flex-col justify-between p-3"
                  >
                    <span className="text-xs font-medium">{role}</span>
                    <span className="font-mono text-sm font-semibold">{hex}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-card p-2">
                    <input
                      type="color"
                      value={hex}
                      onChange={(e) => updateColor(i, e.target.value)}
                      aria-label={`${role} color picker`}
                      className="h-7 w-9 cursor-pointer rounded border border-input bg-transparent p-0.5"
                    />
                    <Input
                      value={colors[i] ?? hex}
                      onChange={(e) => updateColor(i, e.target.value)}
                      aria-label={`${role} hex`}
                      className="h-7 font-mono text-xs"
                      spellCheck={false}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{ backgroundColor: surface, color: ink }}
            className="space-y-3 rounded-xl border border-border p-6"
          >
            <span
              style={{ backgroundColor: primary, color: readableText(primary) }}
              className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
            >
              {fontPair.heading} + {fontPair.body}
            </span>
            <p className="text-2xl font-bold">{brandName || 'Your Brand'}</p>
            <p className="max-w-xl text-sm opacity-85">{brief}</p>
            <span
              style={{ backgroundColor: primary, color: readableText(primary) }}
              className="inline-flex rounded-md px-4 py-2 text-sm font-medium"
            >
              Primary action
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Accessible text pairs (WCAG AA 4.5:1+)</CardTitle>
        </CardHeader>
        <CardContent>
          {pairs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No pair in this palette reaches 4.5:1 yet. Make Surface lighter or Ink darker.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {pairs.map((p) => (
                <div
                  key={`${p.fg}-${p.bg}`}
                  style={{ backgroundColor: p.bg, color: p.fg }}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm font-medium"
                >
                  <span className="font-mono text-xs">
                    {p.fg} on {p.bg}
                  </span>
                  <Badge variant="secondary">{p.ratio.toFixed(1)}:1</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>Export tokens</CardTitle>
          <div className="flex gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={exportFormat === 'css' ? 'default' : 'outline'}
              onClick={() => setExportFormat('css')}
            >
              CSS
            </Button>
            <Button
              type="button"
              size="sm"
              variant={exportFormat === 'json' ? 'default' : 'outline'}
              onClick={() => setExportFormat('json')}
            >
              JSON
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <CodeBlock label="Brand tokens" code={tokensCode} />
        </CardContent>
      </Card>
    </div>
  );
}
