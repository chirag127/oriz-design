'use client';

import { SparklesIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { paletteToCss } from '@/lib/color/core';
import { type Cluster, kmeans, type Lab, samplePixels } from '@/lib/color/kmeans';
import { CodeBlock, fileToImageData, ImageDrop, SwatchCard } from '../shared';

function makeSampleImageData(): { data: ImageData; previewUrl: string } {
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 150;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable.');
  const bands = ['#0f172a', '#1d4ed8', '#0ea5e9', '#f59e0b', '#fb7185', '#f8fafc'];
  bands.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, i * 25, 240, 25);
  });
  ctx.fillStyle = '#14b8a6';
  ctx.beginPath();
  ctx.arc(175, 75, 42, 0, Math.PI * 2);
  ctx.fill();
  return { data: ctx.getImageData(0, 0, 240, 150), previewUrl: canvas.toDataURL('image/png') };
}

export function ImagePaletteTool() {
  const [count, setCount] = useState(6);
  const [points, setPoints] = useState<Lab[] | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isObjectUrl, setIsObjectUrl] = useState(false);
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl && isObjectUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl, isObjectUrl]);

  useEffect(() => {
    if (!points) return;
    setClusters(kmeans(points, count));
  }, [points, count]);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      try {
        const result = await fileToImageData(file, 320);
        if (previewUrl && isObjectUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(result.previewUrl);
        setIsObjectUrl(true);
        setPoints(samplePixels(result.data.data));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not read that image.');
      }
    },
    [previewUrl, isObjectUrl],
  );

  const loadSample = () => {
    setError(null);
    const sample = makeSampleImageData();
    if (previewUrl && isObjectUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(sample.previewUrl);
    setIsObjectUrl(false);
    setPoints(samplePixels(sample.data.data));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>Choose an image</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={loadSample}>
            <SparklesIcon aria-hidden="true" />
            <span>Try sample image</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <ImageDrop onImage={(file) => void handleFile(file)} />
          <div className="grid max-w-sm gap-1.5">
            <Label htmlFor="kmeans-count">Colors to extract: {count}</Label>
            <Slider
              id="kmeans-count"
              value={count}
              min={2}
              max={12}
              ariaLabel="Number of colors to extract"
              onChange={setCount}
            />
          </div>
          {error && <Alert variant="destructive">{error}</Alert>}
        </CardContent>
      </Card>

      {previewUrl && clusters.length > 0 && (
        <div className="space-y-6" data-testid="extracted-palette">
          <Card>
            <CardHeader>
              <CardTitle>Extracted colors</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-5 md:grid-cols-[240px_1fr]">
                {/* biome-ignore lint/performance/noImgElement: client blob/data preview */}
                <img
                  src={previewUrl}
                  alt="Uploaded preview"
                  className="max-h-56 w-full rounded-lg border border-border object-contain bg-muted/30"
                />
                <div className="space-y-4">
                  <div className="flex h-10 w-full overflow-hidden rounded-lg border border-border">
                    {clusters.map((c) => (
                      <div
                        key={c.hex}
                        style={{ backgroundColor: c.hex, width: `${Math.max(4, c.share * 100)}%` }}
                        title={`${c.hex} (${Math.round(c.share * 100)}%)`}
                      />
                    ))}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {clusters.map((c, i) => (
                      <SwatchCard
                        key={`${c.hex}-${i}`}
                        hex={c.hex}
                        label={`Color ${i + 1}`}
                        note={`${Math.round(c.share * 100)}% of image`}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <CodeBlock
                label="CSS custom properties"
                code={paletteToCss(
                  clusters.map((c) => c.hex),
                  'image',
                )}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
