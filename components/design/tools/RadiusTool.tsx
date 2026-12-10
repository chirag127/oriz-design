'use client';

import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Slider } from '@/components/ui/slider';
import { blobRadiusCss, type Corners, type RadiusUnit, radiusCss } from '@/lib/css-tools';
import { CodeBlock } from '../shared';

type Mode = 'corners' | 'blob';

const CORNER_KEYS: readonly { key: keyof Corners; label: string }[] = [
  { key: 'topLeft', label: 'Top left' },
  { key: 'topRight', label: 'Top right' },
  { key: 'bottomRight', label: 'Bottom right' },
  { key: 'bottomLeft', label: 'Bottom left' },
];

export function RadiusTool() {
  const [mode, setMode] = useState<Mode>('corners');
  const [unit, setUnit] = useState<RadiusUnit>('px');
  const [linked, setLinked] = useState(true);
  const [corners, setCorners] = useState<Corners>({
    topLeft: 16,
    topRight: 16,
    bottomRight: 16,
    bottomLeft: 16,
  });
  const [blobH, setBlobH] = useState<Corners>({
    topLeft: 62,
    topRight: 38,
    bottomRight: 54,
    bottomLeft: 46,
  });
  const [blobV, setBlobV] = useState<Corners>({
    topLeft: 44,
    topRight: 58,
    bottomRight: 42,
    bottomLeft: 56,
  });

  const max = unit === 'rem' ? 8 : unit === '%' ? 50 : 120;
  const step = unit === 'rem' ? 0.25 : 1;

  const value = useMemo(
    () => (mode === 'blob' ? blobRadiusCss(blobH, blobV) : radiusCss(corners, unit)),
    [mode, corners, unit, blobH, blobV],
  );

  const setCorner = (key: keyof Corners, next: number) => {
    setCorners((prev) =>
      linked
        ? { topLeft: next, topRight: next, bottomRight: next, bottomLeft: next }
        : { ...prev, [key]: next },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex min-h-64 items-center justify-center rounded-xl border border-border bg-muted/40 p-10">
        <div
          style={{ borderRadius: value }}
          className="flex size-48 items-center justify-center bg-primary text-sm font-medium text-primary-foreground shadow-sm transition-[border-radius]"
          data-testid="radius-preview"
        >
          Preview
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>Shape settings</CardTitle>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={mode === 'corners' ? 'default' : 'outline'}
              onClick={() => setMode('corners')}
            >
              Corners
            </Button>
            <Button
              type="button"
              size="sm"
              variant={mode === 'blob' ? 'default' : 'outline'}
              onClick={() => setMode('blob')}
            >
              Blob (8-value)
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {mode === 'corners' ? (
            <>
              <div className="flex flex-wrap items-center gap-6">
                <div className="w-36 space-y-1.5">
                  <Label htmlFor="rad-unit">Unit</Label>
                  <NativeSelect
                    id="rad-unit"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as RadiusUnit)}
                  >
                    <option value="px">px</option>
                    <option value="rem">rem</option>
                    <option value="%">%</option>
                  </NativeSelect>
                </div>
                <label className="mt-5 inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={linked}
                    onChange={(e) => setLinked(e.target.checked)}
                    className="size-4 accent-primary"
                  />
                  <span>Link all four corners</span>
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {CORNER_KEYS.map(({ key, label }) => (
                  <div key={key} className="grid gap-1">
                    <span className="text-sm font-medium">
                      {label}: {corners[key]}
                      {unit}
                    </span>
                    <Slider
                      value={corners[key]}
                      min={0}
                      max={max}
                      step={step}
                      ariaLabel={`${label} corner radius`}
                      onChange={(n) => setCorner(key, n)}
                    />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-3">
                <p className="text-sm font-semibold">Horizontal radii (%)</p>
                {CORNER_KEYS.map(({ key, label }) => (
                  <div key={`h-${key}`} className="grid gap-1">
                    <span className="text-xs text-muted-foreground">
                      {label}: {blobH[key]}%
                    </span>
                    <Slider
                      value={blobH[key]}
                      min={10}
                      max={90}
                      ariaLabel={`Horizontal ${label}`}
                      onChange={(n) => setBlobH((prev) => ({ ...prev, [key]: n }))}
                    />
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                <p className="text-sm font-semibold">Vertical radii (%)</p>
                {CORNER_KEYS.map(({ key, label }) => (
                  <div key={`v-${key}`} className="grid gap-1">
                    <span className="text-xs text-muted-foreground">
                      {label}: {blobV[key]}%
                    </span>
                    <Slider
                      value={blobV[key]}
                      min={10}
                      max={90}
                      ariaLabel={`Vertical ${label}`}
                      onChange={(n) => setBlobV((prev) => ({ ...prev, [key]: n }))}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <CodeBlock label="CSS declaration" code={`border-radius: ${value};`} />
        </CardContent>
      </Card>
    </div>
  );
}
