'use client';

import { DownloadIcon } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { normalizeHex } from '@/lib/color/core';
import {
  buildIco,
  HTML_SNIPPET,
  ICO_SIZES,
  PNG_SIZES,
  type PngImage,
  pngFileName,
  webManifest,
} from '@/lib/favicon';
import { CodeBlock, ColorField, ImageDrop, triggerDownload } from '../shared';

type Shape = 'rounded' | 'circle' | 'square';
type SourceMode = 'text' | 'image';

function drawIcon(
  canvas: HTMLCanvasElement,
  size: number,
  options: {
    readonly source: SourceMode;
    readonly text: string;
    readonly bg: string;
    readonly fg: string;
    readonly shape: Shape;
    readonly image: HTMLImageElement | null;
  },
): void {
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, size, size);

  ctx.save();
  ctx.beginPath();
  if (options.shape === 'circle') {
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  } else if (options.shape === 'rounded') {
    const r = size * 0.22;
    ctx.roundRect(0, 0, size, size, r);
  } else {
    ctx.rect(0, 0, size, size);
  }
  ctx.clip();

  ctx.fillStyle = options.bg;
  ctx.fillRect(0, 0, size, size);

  if (options.source === 'image' && options.image) {
    const img = options.image;
    const ratio = Math.max(size / (img.naturalWidth || 1), size / (img.naturalHeight || 1));
    const w = img.naturalWidth * ratio;
    const h = img.naturalHeight * ratio;
    ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
  } else {
    ctx.fillStyle = options.fg;
    const label = options.text.trim() || 'A';
    const fontScale = label.length >= 2 ? 0.48 : 0.62;
    ctx.font = `700 ${Math.round(size * fontScale)}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, size / 2, size * 0.53);
  }
  ctx.restore();
}

function canvasToPng(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        reject(new Error('Could not render PNG bytes.'));
        return;
      }
      resolve(new Uint8Array(await blob.arrayBuffer()));
    }, 'image/png');
  });
}

export function FaviconTool() {
  const [source, setSource] = useState<SourceMode>('text');
  const [text, setText] = useState('OZ');
  const [siteName, setSiteName] = useState('Oriz');
  const [bg, setBg] = useState('#18181b');
  const [fg, setFg] = useState('#ffffff');
  const [shape, setShape] = useState<Shape>('rounded');
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const safeBg = normalizeHex(bg) ?? '#18181b';
  const safeFg = normalizeHex(fg) ?? '#ffffff';

  useEffect(() => {
    if (!previewRef.current) return;
    drawIcon(previewRef.current, 192, { source, text, bg: safeBg, fg: safeFg, shape, image });
  }, [source, text, safeBg, safeFg, shape, image]);

  const handleImage = useCallback((file: File) => {
    setError(null);
    const url = URL.createObjectURL(file);
    const el = new Image();
    el.onload = () => {
      setImage(el);
      setSource('image');
      URL.revokeObjectURL(url);
    };
    el.onerror = () => {
      URL.revokeObjectURL(url);
      setError('Could not read that image.');
    };
    el.src = url;
  }, []);

  const downloadZip = async () => {
    setBusy(true);
    setError(null);
    try {
      const { strToU8, zipSync } = await import('fflate');
      const canvas = document.createElement('canvas');
      const entries: Record<string, Uint8Array> = {};
      const icoImages: PngImage[] = [];
      for (const size of PNG_SIZES) {
        drawIcon(canvas, size, { source, text, bg: safeBg, fg: safeFg, shape, image });
        const bytes = await canvasToPng(canvas);
        entries[pngFileName(size)] = bytes;
        if ((ICO_SIZES as readonly number[]).includes(size)) icoImages.push({ size, data: bytes });
      }
      entries['favicon.ico'] = buildIco(icoImages);
      entries['site.webmanifest'] = strToU8(webManifest(siteName.trim() || 'Site', safeBg, safeBg));
      entries['head-tags.html'] = strToU8(`${HTML_SNIPPET}\n`);
      const zipped = zipSync(entries, { level: 6 });
      const copy = new Uint8Array(zipped.byteLength);
      copy.set(zipped);
      triggerDownload(new Blob([copy], { type: 'application/zip' }), 'favicons.zip');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not build the ZIP file.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <CardTitle>Icon design</CardTitle>
            <div className="flex gap-1.5">
              <Button
                type="button"
                size="sm"
                variant={source === 'text' ? 'default' : 'outline'}
                onClick={() => setSource('text')}
              >
                Text / emoji
              </Button>
              <Button
                type="button"
                size="sm"
                variant={source === 'image' ? 'default' : 'outline'}
                onClick={() => setSource('image')}
              >
                Image
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {source === 'text' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="fav-text">Letters or emoji (1 to 3 chars)</Label>
                  <Input id="fav-text" value={text} maxLength={4} onChange={(e) => setText(e.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="fav-name">Site name (for manifest)</Label>
                  <Input id="fav-name" value={siteName} onChange={(e) => setSiteName(e.target.value)} />
                </div>
                <ColorField id="fav-bg" label="Background" value={bg} onChange={setBg} />
                <ColorField id="fav-fg" label="Text color" value={fg} onChange={setFg} />
              </div>
            ) : (
              <div className="space-y-4">
                <ImageDrop onImage={handleImage} hint="Square PNG, SVG-exported PNG or JPEG works best." />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-1.5">
                    <Label htmlFor="fav-name-img">Site name (for manifest)</Label>
                    <Input id="fav-name-img" value={siteName} onChange={(e) => setSiteName(e.target.value)} />
                  </div>
                  <ColorField id="fav-bg-img" label="Backdrop color" value={bg} onChange={setBg} />
                </div>
              </div>
            )}

            <div className="max-w-xs space-y-1.5">
              <Label htmlFor="fav-shape">Shape</Label>
              <NativeSelect id="fav-shape" value={shape} onChange={(e) => setShape(e.target.value as Shape)}>
                <option value="rounded">Rounded square</option>
                <option value="circle">Circle</option>
                <option value="square">Square</option>
              </NativeSelect>
            </div>

            {error && <Alert variant="destructive">{error}</Alert>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <div className="checkerboard rounded-xl border border-border p-4">
              <canvas
                ref={previewRef}
                width={192}
                height={192}
                className="size-32"
                data-testid="favicon-canvas"
                aria-label="Favicon preview"
              />
            </div>
            <p className="text-center text-xs text-muted-foreground">
              ZIP includes favicon.ico (16, 32, 48), PNGs (16 to 512), apple-touch-icon.png and
              site.webmanifest.
            </p>
            <Button type="button" onClick={() => void downloadZip()} disabled={busy} className="w-full">
              <DownloadIcon aria-hidden="true" />
              <span>{busy ? 'Building ZIP…' : 'Download favicons.zip'}</span>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>HTML tags for &lt;head&gt;</CardTitle>
        </CardHeader>
        <CardContent>
          <CodeBlock label="Copy HTML" code={HTML_SNIPPET} />
        </CardContent>
      </Card>
    </div>
  );
}
