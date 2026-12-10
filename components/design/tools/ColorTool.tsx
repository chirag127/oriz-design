'use client';

import { useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  type ColorModel,
  contrastRatio,
  formatAll,
  nearestNamedColor,
  normalizeHex,
  readableText,
} from '@/lib/color/core';
import { CopyButton } from '../shared';

const PRESETS = ['#2563eb', '#0f766e', '#d97706', '#dc2626', '#7c3aed', '#18181b'];
const FORMAT_LABELS: readonly { key: ColorModel; label: string }[] = [
  { key: 'hex', label: 'HEX' },
  { key: 'rgb', label: 'RGB' },
  { key: 'hsl', label: 'HSL' },
  { key: 'oklch', label: 'OKLCH' },
  { key: 'oklab', label: 'OKLab' },
];

export function ColorTool() {
  const [input, setInput] = useState('#2563eb');
  const formats = formatAll(input);
  const validHex = normalizeHex(input);
  const swatch = validHex ?? '#808080';
  const textOnSwatch = readableText(swatch);
  const onBlack = contrastRatio('#000000', swatch);
  const onWhite = contrastRatio('#ffffff', swatch);
  const named = validHex ? nearestNamedColor(validHex) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Pick or enter a color</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="oriz-color-picker">
            <HexColorPicker color={swatch} onChange={setInput} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="color-input">CSS color value</Label>
            <Input
              id="color-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="#2563eb, rgb(37 99 235), oklch(0.55 0.21 262)"
              spellCheck={false}
              aria-invalid={!validHex}
              className="font-mono"
            />
            {!validHex && (
              <p role="alert" className="text-xs text-destructive">
                Enter a valid CSS color (HEX, RGB, HSL, OKLCH, OKLab or named color).
              </p>
            )}
          </div>
          <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
            <legend className="sr-only">Preset colors</legend>
            {PRESETS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setInput(hex)}
                style={{ backgroundColor: hex }}
                aria-label={`Use preset ${hex}`}
                className="size-8 rounded-md border border-border transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            ))}
          </fieldset>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <div
          style={{ backgroundColor: swatch, color: textOnSwatch }}
          className="flex min-h-36 flex-col justify-between rounded-xl border border-border p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-2xl font-bold">{validHex ?? 'Invalid color'}</span>
            {named && (
              <span className="rounded-full border border-current/25 px-2.5 py-0.5 text-xs font-medium">
                Nearest CSS name: {named}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span>Best text: {textOnSwatch === '#ffffff' ? 'White (#ffffff)' : 'Black (#000000)'}</span>
            <span>On white: {onWhite.toFixed(2)}:1</span>
            <span>On black: {onBlack.toFixed(2)}:1</span>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Color formats</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {FORMAT_LABELS.map(({ key, label }) => {
              const value = formats?.[key] ?? '';
              return (
                <div
                  key={key}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-3 py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="w-16 justify-center font-mono">
                      {label}
                    </Badge>
                    <code className="font-mono text-sm" data-testid={`format-${key}`}>
                      {value || '—'}
                    </code>
                  </div>
                  {value && <CopyButton text={value} label={`Copy ${label}`} />}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
