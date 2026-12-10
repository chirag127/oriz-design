import type { MetadataRoute } from 'next';
import { appUrl } from '@/lib/site';
import { TOOLS, toolHref } from '@/lib/tools';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const paths = ['/', ...TOOLS.map((t) => toolHref(t.slug)), '/privacy/'];
  return paths.map((path) => ({ url: appUrl(path), lastModified }));
}
