// Site constants and SEO helpers built on @chirag127/seo. Server-only use (pages and layouts).
import { buildMetadata, type SiteConfig } from '@chirag127/seo';
import type { Metadata } from 'next';

/** Must match next.config.mjs basePath and wrangler.jsonc assets.base_path. */
export const BASE_PATH = '/design';
export const ORIGIN = 'https://oriz.in';

export const SITE: SiteConfig = {
  name: 'Oriz Design',
  url: `${ORIGIN}${BASE_PATH}/`,
  tagline: 'Free color, type and CSS design tools in your browser',
  description:
    'Free design tools that run in your browser: color converter, palettes, image palette, gradients, contrast checker and fixer, color-blind simulator, type scale, font pairs, shadows, radius, brand kit and favicons.',
  locale: 'en_IN',
  defaultOgImage: 'og-default.png',
  logoPath: 'icon-512.png',
  icons: {
    icon: [{ url: `${BASE_PATH}/favicon.svg`, type: 'image/svg+xml' }],
    apple: [{ url: `${BASE_PATH}/icon-192.png` }],
  },
  manifest: 'manifest.webmanifest',
};

/** Absolute URL for an app path such as `/contrast/` (the base path is added). */
export function appUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${ORIGIN}${BASE_PATH}${clean === '/' ? '/' : clean}`;
}

export function pageMetadata(input: {
  readonly title: string;
  readonly description: string;
  readonly path: string;
  readonly keywords?: readonly string[];
  readonly noindex?: boolean;
}): Metadata {
  return buildMetadata({
    site: SITE,
    page: {
      title: input.title,
      description: input.description,
      path: `${BASE_PATH}${input.path}`,
      ...(input.keywords ? { keywords: input.keywords } : {}),
      ...(input.noindex ? { noindex: true } : {}),
    },
  });
}
