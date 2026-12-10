'use client';

import { SparklesIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { normalizeHex, readableText } from '@/lib/color/core';
import { simulateHex, simulatePixels, VISION_TYPES, type VisionType } from '@/lib/color/vision';
import { fileToImageData, ImageDrop } from '../shared';

function makeChartSample(): ImageData {
  const canvas = document.createElement('canvas');
  canvas.width = 280;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 280, 160);
  const bars = [
    { color: '#dc2626', h: 100 },
    { color: '#16a34a', h: 120 },
    { color: '#2563eb', h: 85 },
    { color: '#eab308', h: 110 },
    { color: '#9333ea', h: 70 },
  ];
  bars.forEach((bar, i) => {
    ctx.fillStyle = bar.color;
    ctx.fillRect(24 + i * 48, 140 - bar.h, 34, bar.h);
  });
  return ctx.getImageData(0, 0, 280, 160);
}

function ImageSimCanvas({
  source,
  type,
}: {
  readonly source: ImageData;
  readonly type: VisionType | 'normal';
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    canvas.width = source.width;
    canvas.height = source.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const copy = new ImageData(new Uint8ClampedArray(source.data), source.width, source.height);
    if (type !== 'normal') simulatePixels(copy.data, type);
    ctx.putImageData(copy, 0, 0);
  }, [source, type]);

  return (
    <canvas
      ref={ref}
      className="max-h-48 w-full rounded-lg border border-border bg-muted/30 object-contain"
      aria-label={`${type} simulation preview`}
    />
  );
}

export function ColorBlindTool() {
  const [paletteText, setPaletteText] = useState('#dc2626, #16a34a, #2563eb, #eab308, #9333ea');
  const [imageData, setImageData] = useState<ImageData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const colors = useMemo(
    () =>
      paletteText
        .split(/[\s,;]+/)
        .map((part) => normalizeHex(part))
        .filter((hex): hex is string => hex !== null)
        .slice(0, 10),
    [paletteText],
  );

  const handleFile = useCallback(async (file: File) => {
    setError(null);
    try {
      const { data, previewUrl } = await fileToImageData(file, 360);
      URL.revokeObjectURL(previewUrl);
      setImageData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load that image.');
    }
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Palette simulation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-1.5">
            <Label htmlFor="cb-palette">Colors (comma or space separated)</Label>
            <Input
              id="cb-palette"
              value={paletteText}
              onChange={(e) => setPaletteText(e.target.value)}
              spellCheck={false}
              className="font-mono"
            />
          </div>

          <div className="grid gap-4" data-testid="vision-grid">
            <div className="space-y-1.5">
              <p className="text-sm font-medium">Normal vision</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {colors.map((hex, i) => (
                  <div
                    key={`normal-${hex}-${i}`}
                    style={{ backgroundColor: hex, color: readableText(hex) }}
                    className="rounded-lg border border-border px-3 py-4 font-mono text-xs font-semibold"
                  >
                    {hex}
                  </div>
                ))}
              </div>
            </div>

            {VISION_TYPES.map((vt) => (
              <div key={vt.id} className="space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-medium">{vt.label}</p>
                  <p className="text-xs text-muted-foreground">{vt.note}</p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {colors.map((hex, i) => {
                    const sim = simulateHex(hex, vt.id) ?? hex;
                    return (
                      <div
                        key={`${vt.id}-${hex}-${i}`}
                        style={{ backgroundColor: sim, color: readableText(sim) }}
                        className="rounded-lg border border-border px-3 py-4 font-mono text-xs font-semibold"
                      >
                        {sim}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>Image simulation</CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setError(null);
              setImageData(makeChartSample());
            }}
          >
            <SparklesIcon aria-hidden="true" />
            <span>Try sample chart</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-5">
          <ImageDrop onImage={(file) => void handleFile(file)} />
          {error && <Alert variant="destructive">{error}</Alert>}

          {imageData && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="vision-images">
              <div className="space-y-1.5">
                <p className="text-sm font-medium">Original</p>
                <ImageSimCanvas source={imageData} type="normal" />
              </div>
              {VISION_TYPES.map((vt) => (
                <div key={vt.id} className="space-y-1.5">
                  <p className="text-sm font-medium">{vt.label}</p>
                  <ImageSimCanvas source={imageData} type={vt.id} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
