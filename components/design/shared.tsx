'use client';

import { CheckIcon, CopyIcon, UploadIcon } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { normalizeHex, readableText } from '@/lib/color/core';
import { cn } from '@/lib/utils';
import { DEFAULT_DROP_HINT, DROP_ZONE_CLASS, type ImageDropProps } from './image-drop-zone-shared';

export function CopyButton({
  text,
  label = 'Copy',
  size = 'sm',
  variant = 'outline',
  className,
}: {
  readonly text: string;
  readonly label?: string;
  readonly size?: 'sm' | 'default';
  readonly variant?: 'outline' | 'secondary' | 'ghost';
  readonly className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }, [text]);

  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      onClick={() => void copy()}
      className={className}
      aria-label={`${label}: ${text.slice(0, 40)}`}
    >
      {copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
      <span>{copied ? 'Copied' : label}</span>
    </Button>
  );
}

export function ColorField({
  label,
  value,
  onChange,
  id: explicitId,
}: {
  readonly label: string;
  readonly value: string;
  readonly onChange: (next: string) => void;
  readonly id?: string;
}) {
  const autoId = useId();
  const id = explicitId ?? autoId;
  const swatch = normalizeHex(value) ?? '#808080';

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={swatch}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`${label} color picker`}
          className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-input bg-transparent p-0.5"
        />
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          className="font-mono"
        />
      </div>
    </div>
  );
}

export function SwatchCard({
  hex,
  label,
  note,
  extra,
}: {
  readonly hex: string;
  readonly label?: string;
  readonly note?: string;
  readonly extra?: ReactNode;
}) {
  const fg = readableText(hex);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
      <button
        type="button"
        onClick={() => void copy()}
        style={{ backgroundColor: hex, color: fg }}
        className="flex min-h-20 w-full flex-col items-start justify-between p-3 text-left transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        aria-label={`Copy ${label ? `${label} ` : ''}${hex}`}
      >
        <span className="text-xs font-medium">{label ?? ''}</span>
        <span className="font-mono text-sm font-semibold">{copied ? 'Copied' : hex}</span>
      </button>
      {(note || extra) && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-muted-foreground">
          {note ? <span>{note}</span> : <span />}
          {extra}
        </div>
      )}
    </div>
  );
}

export function CodeBlock({ label, code }: { readonly label: string; readonly code: string }) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">{label}</span>
        <CopyButton text={code} label="Copy code" />
      </div>
      {/* Scrollable code must be keyboard reachable (axe scrollable-region-focusable, WCAG 2.1.1). */}
      <section
        tabIndex={0}
        aria-label={label}
        className="overflow-x-auto rounded-lg border border-border bg-muted/50 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <pre className="p-3 font-mono text-xs leading-relaxed">
          <code>{code}</code>
        </pre>
      </section>
    </div>
  );
}

type DropZoneComponent = (props: ImageDropProps) => ReactNode;

/**
 * Image file picker. Until the react-dropzone chunk loads (right after hydration), a native file input with the
 * same look works, so the picker is usable at once and react-dropzone stays out of the first-load JS.
 */
export function ImageDrop({ onImage, hint = DEFAULT_DROP_HINT }: ImageDropProps) {
  const [Zone, setZone] = useState<DropZoneComponent | null>(null);

  useEffect(() => {
    let live = true;
    void import('./image-drop-zone').then((mod) => {
      if (live) setZone(() => mod.ImageDropZone);
    });
    return () => {
      live = false;
    };
  }, []);

  if (Zone) return <Zone onImage={onImage} hint={hint} />;

  return (
    <label className={cn(DROP_ZONE_CLASS, 'has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50')}>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        data-testid="image-drop-input"
        aria-label="Choose an image file"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onImage(file);
        }}
      />
      <UploadIcon className="size-6 text-muted-foreground" aria-hidden="true" />
      <span className="text-sm font-medium">Drop an image here, or press to choose a file</span>
      <span className="text-xs text-muted-foreground">{hint}</span>
    </label>
  );
}

/** Loads a browser File into an HTMLImageElement and returns its ImageData (scaled to maxSide). */
export async function fileToImageData(
  file: File,
  maxSide = 320,
): Promise<{ data: ImageData; previewUrl: string; width: number; height: number }> {
  const previewUrl = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode this image file.'));
    el.src = previewUrl;
  });
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
  const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable.');
  ctx.drawImage(img, 0, 0, width, height);
  return { data: ctx.getImageData(0, 0, width, height), previewUrl, width, height };
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
