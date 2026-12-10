'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Slider } from '@/components/ui/slider';
import { fluidClamp, SCALE_RATIOS, typeScale, typeScaleCss } from '@/lib/css-tools';
import { CodeBlock } from '../shared';

export function TypeScaleTool() {
  const [basePx, setBasePx] = useState(16);
  const [ratio, setRatio] = useState(1.25);
  const [up, setUp] = useState(5);
  const [down, setDown] = useState(2);
  const [fluid, setFluid] = useState(false);
  const [maxBase, setMaxBase] = useState(18);
  const [maxRatio, setMaxRatio] = useState(1.333);
  const [sample, setSample] = useState('Good typography is invisible until it breaks.');

  const steps = useMemo(() => typeScale(basePx, ratio, up, down), [basePx, ratio, up, down]);
  const css = useMemo(
    () => typeScaleCss(steps, fluid ? { maxBase, maxRatio } : undefined),
    [steps, fluid, maxBase, maxRatio],
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Scale parameters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="grid gap-1.5">
              <Label htmlFor="ts-base">Base size: {basePx} px</Label>
              <Slider
                id="ts-base"
                value={basePx}
                min={12}
                max={24}
                ariaLabel="Base font size in pixels"
                onChange={setBasePx}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="ts-ratio">Ratio</Label>
              <NativeSelect
                id="ts-ratio"
                value={String(ratio)}
                onChange={(e) => setRatio(Number(e.target.value))}
              >
                {SCALE_RATIOS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="ts-up">Steps up: {up}</Label>
              <Slider
                id="ts-up"
                value={up}
                min={2}
                max={7}
                ariaLabel="Number of steps above base"
                onChange={setUp}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="ts-down">Steps down: {down}</Label>
              <Slider
                id="ts-down"
                value={down}
                min={0}
                max={2}
                ariaLabel="Number of steps below base"
                onChange={setDown}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={fluid}
                onChange={(e) => setFluid(e.target.checked)}
                className="size-4 accent-primary"
              />
              <span>Fluid clamp() from 360 px to 1280 px viewport</span>
            </label>
            {fluid && (
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Label htmlFor="ts-max-base">Desktop base (px)</Label>
                  <Input
                    id="ts-max-base"
                    type="number"
                    min={14}
                    max={28}
                    value={maxBase}
                    onChange={(e) => setMaxBase(Number(e.target.value) || 18)}
                    className="w-20 font-mono"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor="ts-max-ratio">Desktop ratio</Label>
                  <NativeSelect
                    id="ts-max-ratio"
                    value={String(maxRatio)}
                    onChange={(e) => setMaxRatio(Number(e.target.value))}
                    className="w-48"
                  >
                    {SCALE_RATIOS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              </div>
            )}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="ts-sample">Preview text</Label>
            <Input id="ts-sample" value={sample} onChange={(e) => setSample(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border" data-testid="type-scale-list">
          {steps.map((s) => {
            const maxPx = maxBase * maxRatio ** s.step;
            return (
              <div key={s.name} className="space-y-1 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">--text-{s.name}</span>
                  <span>{s.px} px</span>
                  <span>{s.rem} rem</span>
                  {fluid && <span className="truncate">{fluidClamp(s.px, maxPx)}</span>}
                </div>
                <p
                  style={{ fontSize: `${Math.min(72, s.px)}px`, lineHeight: 1.2 }}
                  className="truncate font-semibold tracking-tight"
                >
                  {sample}
                </p>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>CSS custom properties</CardTitle>
        </CardHeader>
        <CardContent>
          <CodeBlock label="Copy CSS" code={css} />
        </CardContent>
      </Card>
    </div>
  );
}
