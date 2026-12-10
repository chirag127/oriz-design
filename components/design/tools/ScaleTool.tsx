'use client';

import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { colorScale, contrastRatio, normalizeHex, readableText } from '@/lib/color/core';
import { CodeBlock, ColorField, CopyButton } from '../shared';

type ExportKind = 'tailwind' | 'css' | 'json';

function cleanToken(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'brand'
  );
}

export function ScaleTool() {
  const [base, setBase] = useState('#2563eb');
  const [token, setToken] = useState('brand');
  const [exportKind, setExportKind] = useState<ExportKind>('tailwind');

  const safeBase = normalizeHex(base) ?? '#2563eb';
  const name = cleanToken(token);
  const steps = useMemo(() => colorScale(safeBase), [safeBase]);

  const code = useMemo(() => {
    if (exportKind === 'tailwind') {
      return ['@theme {', ...steps.map((s) => `  --color-${name}-${s.step}: ${s.hex};`), '}', ''].join('\n');
    }
    if (exportKind === 'css') {
      return [':root {', ...steps.map((s) => `  --${name}-${s.step}: ${s.hex};`), '}', ''].join('\n');
    }
    const obj = Object.fromEntries(steps.map((s) => [String(s.step), s.hex]));
    return `${JSON.stringify({ [name]: obj }, null, 2)}\n`;
  }, [exportKind, name, steps]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Scale settings</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <ColorField id="scale-base" label="Base color" value={base} onChange={setBase} />
          <div className="grid gap-1.5">
            <Label htmlFor="scale-name">Token name</Label>
            <Input
              id="scale-name"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="brand"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-11" data-testid="scale-strip">
        {steps.map((s) => (
          <div
            key={s.step}
            style={{ backgroundColor: s.hex, color: readableText(s.hex) }}
            className="flex flex-col justify-between rounded-lg border border-border p-2.5 min-h-24"
          >
            <span className="text-xs font-semibold">{s.step}</span>
            <span className="font-mono text-xs">{s.hex}</span>
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contrast on white and black</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="py-2 pr-3">Step</th>
                <th className="py-2 pr-3">HEX</th>
                <th className="py-2 pr-3">On white</th>
                <th className="py-2 pr-3">On black</th>
                <th className="py-2 text-right">Copy</th>
              </tr>
            </thead>
            <tbody>
              {steps.map((s) => {
                const white = contrastRatio(s.hex, '#ffffff');
                const black = contrastRatio(s.hex, '#000000');
                return (
                  <tr key={s.step} className="border-b border-border/60 last:border-0">
                    <td className="py-2 pr-3 font-medium">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="inline-block size-4 rounded border border-border"
                          style={{ backgroundColor: s.hex }}
                          aria-hidden="true"
                        />
                        {name}-{s.step}
                      </span>
                    </td>
                    <td className="py-2 pr-3 font-mono">{s.hex}</td>
                    <td className="py-2 pr-3">
                      <span className="mr-1.5 font-mono">{white.toFixed(2)}:1</span>
                      {white >= 4.5 && <Badge variant="success">{white >= 7 ? 'AAA' : 'AA'}</Badge>}
                    </td>
                    <td className="py-2 pr-3">
                      <span className="mr-1.5 font-mono">{black.toFixed(2)}:1</span>
                      {black >= 4.5 && <Badge variant="success">{black >= 7 ? 'AAA' : 'AA'}</Badge>}
                    </td>
                    <td className="py-2 text-right">
                      <CopyButton text={s.hex} label="Copy" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>Export tokens</CardTitle>
          <div className="flex gap-1.5">
            {(['tailwind', 'css', 'json'] as const).map((k) => (
              <Button
                key={k}
                type="button"
                size="sm"
                variant={exportKind === k ? 'default' : 'outline'}
                onClick={() => setExportKind(k)}
              >
                {k === 'tailwind' ? 'Tailwind v4' : k.toUpperCase()}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <CodeBlock label="Generated tokens" code={code} />
        </CardContent>
      </Card>
    </div>
  );
}
