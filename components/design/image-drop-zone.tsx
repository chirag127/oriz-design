'use client';

// The react-dropzone drop zone. Loaded with a dynamic import() from ImageDrop in shared.tsx, so react-dropzone
// (about 23 KB gzip) stays out of the first-load JS of every tool page (220 KB budget).
import { UploadIcon } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { cn } from '@/lib/utils';
import { DEFAULT_DROP_HINT, DROP_ZONE_CLASS, type ImageDropProps } from './image-drop-zone-shared';

export function ImageDropZone({ onImage, hint = DEFAULT_DROP_HINT }: ImageDropProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif'] },
    maxFiles: 1,
    onDrop: (files) => {
      const file = files[0];
      if (file) onImage(file);
    },
  });

  return (
    <div {...getRootProps()} className={cn(DROP_ZONE_CLASS, isDragActive && 'border-primary bg-muted/70')}>
      <input {...getInputProps()} data-testid="image-drop-input" aria-label="Choose an image file" />
      <UploadIcon className="size-6 text-muted-foreground" aria-hidden="true" />
      <p className="text-sm font-medium">
        {isDragActive ? 'Drop the image here' : 'Drop an image here, or press to choose a file'}
      </p>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
