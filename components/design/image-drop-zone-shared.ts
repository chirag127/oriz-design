// Props and styles shared by the native file input fallback (shared.tsx) and the react-dropzone zone
// (image-drop-zone.tsx). Kept apart so a static import never pulls react-dropzone into first-load JS.

export interface ImageDropProps {
  readonly onImage: (file: File) => void;
  readonly hint?: string;
}

export const DROP_ZONE_CLASS =
  'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 px-6 py-8 text-center transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

export const DEFAULT_DROP_HINT = 'PNG, JPEG, WebP or GIF. Processed in your browser; never uploaded.';
