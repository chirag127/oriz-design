'use client';

import { PlusIcon, SparklesIcon, Trash2Icon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { type ShadowLayer, shadowCss, smoothShadow } from '@/lib/css-tools';
import { CodeBlock, ColorField } from '../shared';

export function ShadowTool() {
  const [presetLayers, setPresetLayers] = useState(4);
  const [distance, setDistance] = useState(24);
  const [strength, setStrength] = useState(0.16);
  const [shadowColor, setShadowColor] = useState('#0f172a');
  const [darkStage, setDarkStage] = useState(false);
  const [layers, setLayers] = useState<ShadowLayer[]>(() => smoothShadow(4, 24, 0.16, '#0f172a'));

  const css = useMemo(() => shadowCss(layers), [layers]);

  const applySmooth = (count = presetLayers, dist = distance, alpha = strength, color = shadowColor) => {
    setLayers(smoothShadow(count, dist, alpha, color));
  };

  const updateLayer = (index: number, patch: Partial<ShadowLayer>) => {
    setLayers((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  };

  return (
    <div className="space-y-6">
      <div
        className={`flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border border-border p-10 transition-colors ${
          darkStage ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-100 text-zinc-900'
        }`}
      >
        <div
          style={{ boxShadow: css }}
          className={`flex h-36 w-56 items-center justify-center rounded-xl border text-sm font-medium ${
            darkStage ? 'border-zinc-800 bg-zinc-900 text-zinc-100' : 'border-zinc-200 bg-white text-zinc-900'
          }`}
          data-testid="shadow-preview"
        >
          Shadow preview
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => setDarkStage((d) => !d)}>
          Switch to {darkStage ? 'light' : 'dark'} surface
        </Button>
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>Smooth layered preset</CardTitle>
          <Button type="button" size="sm" onClick={() => applySmooth()}>
            <SparklesIcon aria-hidden="true" />
            <span>Rebuild smooth layers</span>
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="grid gap-1.5">
            <Label htmlFor="sh-count">Layers: {presetLayers}</Label>
            <Slider
              id="sh-count"
              value={presetLayers}
              min={1}
              max={6}
              ariaLabel="Smooth shadow layer count"
              onChange={(v) => {
                setPresetLayers(v);
                applySmooth(v, distance, strength, shadowColor);
              }}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="sh-dist">Distance: {distance} px</Label>
            <Slider
              id="sh-dist"
              value={distance}
              min={4}
              max={64}
              ariaLabel="Shadow vertical distance"
              onChange={(v) => {
                setDistance(v);
                applySmooth(presetLayers, v, strength, shadowColor);
              }}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="sh-alpha">Strength: {Math.round(strength * 100)}%</Label>
            <Slider
              id="sh-alpha"
              value={Math.round(strength * 100)}
              min={4}
              max={60}
              ariaLabel="Total shadow opacity"
              onChange={(v) => {
                const a = v / 100;
                setStrength(a);
                applySmooth(presetLayers, distance, a, shadowColor);
              }}
            />
          </div>
          <ColorField
            id="sh-color"
            label="Shadow tint"
            value={shadowColor}
            onChange={(c) => {
              setShadowColor(c);
              if (/^#[0-9a-f]{6}$/i.test(c)) applySmooth(presetLayers, distance, strength, c);
            }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>Edit layers ({layers.length})</CardTitle>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={layers.length >= 8}
            onClick={() =>
              setLayers((prev) => [
                ...prev,
                { x: 0, y: 10, blur: 20, spread: 0, color: shadowColor, alpha: 0.12, inset: false },
              ])
            }
          >
            <PlusIcon aria-hidden="true" />
            <span>Add layer</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {layers.map((layer, i) => (
            <div key={`layer-${i}`} className="space-y-3 rounded-lg border border-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold">Layer {i + 1}</span>
                <div className="flex items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs">
                    <input
                      type="checkbox"
                      checked={layer.inset}
                      onChange={(e) => updateLayer(i, { inset: e.target.checked })}
                      className="size-3.5 accent-primary"
                    />
                    <span>Inset</span>
                  </label>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    disabled={layers.length <= 1}
                    onClick={() => setLayers((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label={`Delete layer ${i + 1}`}
                  >
                    <Trash2Icon aria-hidden="true" />
                  </Button>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div className="grid gap-1">
                  <span className="text-xs text-muted-foreground">X: {layer.x} px</span>
                  <Slider
                    value={layer.x}
                    min={-40}
                    max={40}
                    ariaLabel={`Layer ${i + 1} X offset`}
                    onChange={(x) => updateLayer(i, { x })}
                  />
                </div>
                <div className="grid gap-1">
                  <span className="text-xs text-muted-foreground">Y: {layer.y} px</span>
                  <Slider
                    value={layer.y}
                    min={-40}
                    max={64}
                    ariaLabel={`Layer ${i + 1} Y offset`}
                    onChange={(y) => updateLayer(i, { y })}
                  />
                </div>
                <div className="grid gap-1">
                  <span className="text-xs text-muted-foreground">Blur: {layer.blur} px</span>
                  <Slider
                    value={layer.blur}
                    min={0}
                    max={120}
                    ariaLabel={`Layer ${i + 1} blur`}
                    onChange={(blur) => updateLayer(i, { blur })}
                  />
                </div>
                <div className="grid gap-1">
                  <span className="text-xs text-muted-foreground">Spread: {layer.spread} px</span>
                  <Slider
                    value={layer.spread}
                    min={-20}
                    max={30}
                    ariaLabel={`Layer ${i + 1} spread`}
                    onChange={(spread) => updateLayer(i, { spread })}
                  />
                </div>
                <div className="grid gap-1">
                  <span className="text-xs text-muted-foreground">
                    Opacity: {Math.round(layer.alpha * 100)}%
                  </span>
                  <Slider
                    value={Math.round(layer.alpha * 100)}
                    min={1}
                    max={80}
                    ariaLabel={`Layer ${i + 1} opacity`}
                    onChange={(v) => updateLayer(i, { alpha: v / 100 })}
                  />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>CSS output</CardTitle>
        </CardHeader>
        <CardContent>
          <CodeBlock label="Copy box-shadow" code={`box-shadow: ${css};`} />
        </CardContent>
      </Card>
    </div>
  );
}
