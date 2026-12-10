'use client';

import { ArrowLeftRightIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Slider } from '@/components/ui/slider';
import {
  cssGradient,
  type GradientSpace,
  type GradientStop,
  type GradientType,
  gradientSamples,
  normalizeHex,
} from '@/lib/color/core';
import { CodeBlock, SwatchCard } from '../shared';

const PRESETS: readonly { label: string; angle: number; stops: readonly GradientStop[] }[] = [
  {
    label: 'Ocean',
    angle: 135,
    stops: [
      { color: '#1d4ed8', pos: 0 },
      { color: '#06b6d4', pos: 100 },
    ],
  },
  {
    label: 'Sunset',
    angle: 120,
    stops: [
      { color: '#f97316', pos: 0 },
      { color: '#ec4899', pos: 55 },
      { color: '#6366f1', pos: 100 },
    ],
  },
  {
    label: 'Forest',
    angle: 160,
    stops: [
      { color: '#065f46', pos: 0 },
      { color: '#84cc16', pos: 100 },
    ],
  },
  {
    label: 'Dawn',
    angle: 90,
    stops: [
      { color: '#2563eb', pos: 0 },
      { color: '#facc15', pos: 100 },
    ],
  },
];

export function GradientTool() {
  const [type, setType] = useState<GradientType>('linear');
  const [angle, setAngle] = useState(135);
  const [space, setSpace] = useState<GradientSpace>('oklch');
  const [stops, setStops] = useState<GradientStop[]>([
    { color: '#2563eb', pos: 0 },
    { color: '#f59e0b', pos: 100 },
  ]);

  const css = useMemo(() => cssGradient(stops, { type, angle, space }), [stops, type, angle, space]);
  const midSamples = useMemo(() => gradientSamples(stops, 6, space), [stops, space]);

  const updateStop = (index: number, patch: Partial<GradientStop>) => {
    setStops((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  };

  const addStop = () => {
    if (stops.length >= 8) return;
    setStops((prev) => [...prev, { color: '#10b981', pos: 50 }]);
  };

  const reverse = () => {
    setStops((prev) => [...prev].reverse().map((s) => ({ ...s, pos: 100 - s.pos })));
  };

  return (
    <div className="space-y-6">
      <div className="checkerboard overflow-hidden rounded-xl border border-border">
        <div
          className="h-52 w-full"
          style={{ backgroundImage: css }}
          data-testid="gradient-preview"
          role="img"
          aria-label="Gradient preview"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-muted-foreground">Presets:</span>
        {PRESETS.map((p) => (
          <Button
            key={p.label}
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setAngle(p.angle);
              setStops([...p.stops]);
            }}
          >
            {p.label}
          </Button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Direction and color space</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="grad-type">Type</Label>
                <NativeSelect
                  id="grad-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as GradientType)}
                >
                  <option value="linear">Linear</option>
                  <option value="radial">Radial</option>
                  <option value="conic">Conic</option>
                </NativeSelect>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="grad-space">Interpolation space</Label>
                <NativeSelect
                  id="grad-space"
                  value={space}
                  onChange={(e) => setSpace(e.target.value as GradientSpace)}
                >
                  <option value="oklch">OKLCH (vivid)</option>
                  <option value="oklab">OKLab (smooth)</option>
                  <option value="srgb">sRGB (classic)</option>
                </NativeSelect>
              </div>
            </div>

            {type !== 'radial' && (
              <div className="grid gap-1.5">
                <Label htmlFor="grad-angle">Angle: {angle}°</Label>
                <Slider
                  id="grad-angle"
                  value={angle}
                  min={0}
                  max={360}
                  ariaLabel="Gradient angle in degrees"
                  onChange={setAngle}
                />
              </div>
            )}

            <CodeBlock label="CSS declaration" code={`background-image: ${css};`} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <CardTitle>Color stops ({stops.length}/8)</CardTitle>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="outline" onClick={reverse}>
                <ArrowLeftRightIcon aria-hidden="true" />
                <span>Reverse</span>
              </Button>
              <Button type="button" size="sm" onClick={addStop} disabled={stops.length >= 8}>
                <PlusIcon aria-hidden="true" />
                <span>Add stop</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {stops.map((stop, i) => {
              const safe = normalizeHex(stop.color) ?? '#808080';
              return (
                <div key={`stop-${i}`} className="flex flex-wrap items-center gap-2">
                  <input
                    type="color"
                    value={safe}
                    onChange={(e) => updateStop(i, { color: e.target.value })}
                    aria-label={`Stop ${i + 1} color`}
                    className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-input bg-transparent p-0.5"
                  />
                  <Input
                    value={stop.color}
                    onChange={(e) => updateStop(i, { color: e.target.value })}
                    aria-label={`Stop ${i + 1} hex`}
                    className="w-28 font-mono"
                    spellCheck={false}
                  />
                  <div className="min-w-28 flex-1">
                    <Slider
                      value={stop.pos}
                      min={0}
                      max={100}
                      ariaLabel={`Stop ${i + 1} position`}
                      onChange={(pos) => updateStop(i, { pos })}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-xs text-muted-foreground">{stop.pos}%</span>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    disabled={stops.length <= 2}
                    onClick={() => setStops((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label={`Remove stop ${i + 1}`}
                  >
                    <Trash2Icon aria-hidden="true" />
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sampled steps across the gradient</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-6">
          {midSamples.map((hex, i) => (
            <SwatchCard key={`${hex}-${i}`} hex={hex} label={`Step ${i + 1}`} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
