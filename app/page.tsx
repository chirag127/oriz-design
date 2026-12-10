import { AdSlot } from '@chirag127/ads';
import { JsonLd, webSiteJsonLd } from '@chirag127/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { appUrl, pageMetadata } from '@/lib/site';
import { TOOL_GROUPS, TOOLS, toolHref } from '@/lib/tools';

export const metadata: Metadata = pageMetadata({
  title: 'Free design tools: color, contrast, type, CSS and favicons',
  description:
    'Thirteen free design tools that run in your browser: color converter, palettes, image palette, color scale, gradients, WCAG contrast fixer, color-blind simulator, type scale, font pairs, box shadow, border radius, brand kit and favicon generator.',
  path: '/',
});

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={webSiteJsonLd({
          name: 'Oriz Design',
          url: appUrl('/'),
          description: 'Free color, accessibility, typography, CSS and brand design tools.',
          inLanguage: 'en-IN',
        })}
      />
      <div className="space-y-10">
        <header className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight">Free design tools</h1>
          <p className="max-w-3xl text-base text-muted-foreground">
            Color, accessibility, typography, CSS and brand tools that run in your browser. Nothing is
            uploaded, there is no sign-up, and every tool works offline once the page has loaded.
          </p>
        </header>

        {TOOL_GROUPS.map((group) => (
          <section key={group.id} className="space-y-4" aria-labelledby={`group-${group.id}`}>
            <h2 id={`group-${group.id}`} className="text-xl font-semibold">
              {group.title}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {TOOLS.filter((t) => t.group === group.id).map((tool) => (
                <Link key={tool.slug} href={toolHref(tool.slug)} className="group block rounded-xl">
                  <Card className="h-full transition-colors group-hover:bg-muted/40">
                    <CardHeader>
                      <CardTitle className="group-hover:underline">{tool.name}</CardTitle>
                      <CardDescription>{tool.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_INPAGE ?? ''} />
      </div>
    </>
  );
}
