// Favicon package helpers: ICO container (PNG entries), web manifest and HTML snippet. Pure, no DOM.

export const PNG_SIZES = [16, 32, 48, 180, 192, 512] as const;
export const ICO_SIZES = [16, 32, 48] as const;

export interface PngImage {
  readonly size: number;
  readonly data: Uint8Array;
}

/**
 * Builds a `.ico` file that stores PNG images (supported by every current browser and by Windows Vista and
 * later). Layout: 6-byte header, one 16-byte entry per image, then the PNG bytes.
 */
export function buildIco(images: readonly PngImage[]): Uint8Array {
  const headerSize = 6 + 16 * images.length;
  const total = headerSize + images.reduce((s, img) => s + img.data.length, 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type 1 = icon
  view.setUint16(4, images.length, true);
  let offset = headerSize;
  images.forEach((img, i) => {
    const entry = 6 + 16 * i;
    view.setUint8(entry, img.size >= 256 ? 0 : img.size); // width, 0 means 256
    view.setUint8(entry + 1, img.size >= 256 ? 0 : img.size); // height
    view.setUint8(entry + 2, 0); // palette colors
    view.setUint8(entry + 3, 0); // reserved
    view.setUint16(entry + 4, 1, true); // color planes
    view.setUint16(entry + 6, 32, true); // bits per pixel
    view.setUint32(entry + 8, img.data.length, true);
    view.setUint32(entry + 12, offset, true);
    out.set(img.data, offset);
    offset += img.data.length;
  });
  return out;
}

export interface ParsedIcoEntry {
  readonly width: number;
  readonly height: number;
  readonly bytes: number;
  readonly offset: number;
}

/** Reads the directory of an ICO file (used by tests and as a self-check). */
export function readIcoDirectory(ico: Uint8Array): ParsedIcoEntry[] {
  const view = new DataView(ico.buffer, ico.byteOffset, ico.byteLength);
  if (view.getUint16(0, true) !== 0 || view.getUint16(2, true) !== 1) throw new Error('Not an ICO file');
  const count = view.getUint16(4, true);
  return Array.from({ length: count }, (_, i) => {
    const e = 6 + 16 * i;
    return {
      width: view.getUint8(e) || 256,
      height: view.getUint8(e + 1) || 256,
      bytes: view.getUint32(e + 8, true),
      offset: view.getUint32(e + 12, true),
    };
  });
}

export function webManifest(name: string, themeColor: string, backgroundColor: string): string {
  return `${JSON.stringify(
    {
      name,
      short_name: name.slice(0, 12),
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
      theme_color: themeColor,
      background_color: backgroundColor,
      display: 'standalone',
    },
    null,
    2,
  )}\n`;
}

export const HTML_SNIPPET = [
  '<link rel="icon" href="/favicon.ico" sizes="48x48">',
  '<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
  '<link rel="manifest" href="/site.webmanifest">',
].join('\n');

/** File name for each PNG size in the ZIP. */
export function pngFileName(size: number): string {
  if (size === 180) return 'apple-touch-icon.png';
  if (size === 192 || size === 512) return `icon-${size}.png`;
  return `favicon-${size}.png`;
}
