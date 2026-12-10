'use client';

import { ArrowLeftRightIcon, Wand2Icon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { fixContrast, normalizeHex, wcagGrade } from '@/lib/color/core';
import { ColorField, CopyButton } from '../shared';

const TARGETS: readonly { value: number; label: string }[] = [
  { value: 3, label: '3:1 (AA large text and UI)' },
  { value: 4.5, label: '4.5:1 (AA normal text)' },
  { value: 7, label: '7:1 (AAA normal text)' },
];

export function ContrastTool() {
  const [fg, setFg] = useState('#64748b');
  const [bg, setBg] = useState('#ffffff');
  const [target, setTarget] = useState(4.5);

  const safeFg = normalizeHex(fg) ?? '#000000';
  const safeBg = normalizeHex(bg) ?? '#ffffff';
  const grade = useMemo(() => wcagGrade(safeFg, safeBg), [safeFg, safeBg]);
  const suggestion = useMemo(() => fixContrast(safeFg, safeBg, target), [safeFg, safeBg, target]);

  const swap = () => {
    setFg(safeBg);
    setBg(safeFg);
  };

  const checks: readonly { label: string; requirement: string; pass: boolean }[] = [
    { label: 'AA normal text', requirement: '4.5:1', pass: grade.aaNormal },
    { label: 'AA large text', requirement: '3:1', pass: grade.aaLarge },
    { label: 'AAA normal text', requirement: '7:1', pass: grade.aaaNormal },
    { label: 'AAA large text', requirement: '4.5:1', pass: grade.aaaLarge },
    { label: 'UI and graphics', requirement: '3:1', pass: grade.ui },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>Colors</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={swap}>
            <ArrowLeftRightIcon aria-hidden="true" />
            <span>Swap colors</span>
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <ColorField id="contrast-fg" label="Text color" value={fg} onChange={setFg} />
          <ColorField id="contrast-bg" label="Background color" value={bg} onChange={setBg} />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Live preview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              style={{ backgroundColor: safeBg, color: safeFg }}
              className="space-y-3 rounded-xl border border-border p-6"
              data-testid="contrast-preview"
            >
              <p className="text-2xl font-bold">Large heading (24 px bold)</p>
              <p className="text-base leading-relaxed">
                Normal body text at 16 px. Clear contrast helps everyone read without strain, including people
                with low vision or bright screens outdoors.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span
                  style={{ borderColor: safeFg }}
                  className="inline-flex rounded-md border-2 px-3 py-1 text-sm font-medium"
                >
                  Outlined button
                </span>
                <span className="text-xs underline">Small caption link</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>WCAG 2.2 result</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline justify-between gap-2 rounded-lg border border-border bg-muted/40 p-4">
              <span className="text-sm text-muted-foreground">Contrast ratio</span>
              <span className="font-mono text-3xl font-bold" data-testid="contrast-ratio">
                {grade.ratio.toFixed(2)}:1
              </span>
            </div>
            <div className="grid gap-2">
              {checks.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
                >
                  <span>
                    {item.label} <span className="text-xs text-muted-foreground">({item.requirement})</span>
                  </span>
                  <Badge variant={item.pass ? 'success' : 'destructive'}>{item.pass ? 'Pass' : 'Fail'}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Automatic contrast fix</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-sm space-y-1.5">
            <Label htmlFor="contrast-target">Target contrast</Label>
            <NativeSelect
              id="contrast-target"
              value={String(target)}
              onChange={(e) => setTarget(Number(e.target.value))}
            >
              {TARGETS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </NativeSelect>
          </div>

          {suggestion ? (
            suggestion.direction === 'unchanged' ? (
              <p className="text-sm text-muted-foreground" data-testid="contrast-fix-status">
                The current pair already meets {target}:1 ({suggestion.ratio.toFixed(2)}:1).
              </p>
            ) : (
              <div
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border p-4"
                data-testid="contrast-fix-box"
              >
                <div className="flex items-center gap-3">
                  <div
                    style={{ backgroundColor: safeBg, color: suggestion.hex }}
                    className="grid size-12 place-items-center rounded-lg border border-border text-sm font-bold"
                  >
                    Aa
                  </div>
                  <div>
                    <p className="font-medium">
                      Closest passing text color:{' '}
                      <code className="font-mono" data-testid="contrast-fix-hex">
                        {suggestion.hex}
                      </code>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Moved {suggestion.direction} in OKLCH to reach {suggestion.ratio.toFixed(2)}:1 on{' '}
                      {safeBg}.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <CopyButton text={suggestion.hex} label="Copy fix" />
                  <Button type="button" size="sm" onClick={() => setFg(suggestion.hex)}>
                    <Wand2Icon aria-hidden="true" />
                    <span>Use fix</span>
                  </Button>
                </div>
              </div>
            )
          ) : (
            <p className="text-sm text-destructive">
              No text color can reach {target}:1 against {safeBg}. Change the background color instead.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
