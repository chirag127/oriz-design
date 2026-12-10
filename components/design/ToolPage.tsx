// Server component wrapper for every design tool page: breadcrumbs, JSON-LD (WebApplication, HowTo, FAQPage,
// BreadcrumbList), the interactive tool, how-to steps, FAQs, related tools, and optional AdSlot.
import { AdSlot } from '@chirag127/ads';
import {
  breadcrumbListJsonLd,
  faqPageJsonLd,
  howToJsonLd,
  JsonLd,
  webApplicationJsonLd,
} from '@chirag127/seo';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/shell/Breadcrumbs';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { appUrl, ORIGIN } from '@/lib/site';
import { relatedTools, type Tool, toolHref } from '@/lib/tools';

interface ToolPageProps {
  readonly tool: Tool;
  readonly children: ReactNode;
}

export function ToolPage({ tool, children }: ToolPageProps) {
  const path = toolHref(tool.slug);
  const url = appUrl(path);
  const crumbs = [
    { title: 'Oriz', href: `${ORIGIN}/` },
    { title: 'Design', href: '/' },
    { title: tool.shortName },
  ];
  const jsonLd = [
    webApplicationJsonLd({
      name: `${tool.name} — Oriz Design`,
      description: tool.description,
      url,
      applicationCategory: 'DesignApplication',
      operatingSystem: 'Any (Web Browser)',
    }),
    howToJsonLd({
      name: `How to use ${tool.name}`,
      description: tool.description,
      url,
      tools: [`${tool.name} by Oriz`],
      steps: tool.steps.map((s) => ({ name: s.name, text: s.text })),
    }),
    faqPageJsonLd(tool.faqs),
    breadcrumbListJsonLd([
      { name: 'Oriz', url: `${ORIGIN}/` },
      { name: 'Design', url: appUrl('/') },
      { name: tool.shortName, url },
    ]),
  ];
  const related = relatedTools(tool.slug, 3);

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="space-y-8">
        <header className="space-y-3">
          <Breadcrumbs items={crumbs} />
          <h1 className="text-3xl font-bold tracking-tight">{tool.name}</h1>
          <p className="max-w-3xl text-base text-muted-foreground">{tool.intro}</p>
          <p className="text-xs text-muted-foreground">
            Runs in your browser. Your files and colors stay on your device.
          </p>
        </header>

        <section aria-label={`${tool.name} workspace`}>{children}</section>

        {tool.ads !== false && (
          <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_INPAGE ?? ''} className="my-6" />
        )}

        <Separator />

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">How to use {tool.name.toLowerCase()}</h2>
          <ol className="grid gap-3 sm:grid-cols-3">
            {tool.steps.map((step, i) => (
              <li key={step.name} className="rounded-lg border border-border bg-card p-4">
                <p className="text-xs font-medium text-muted-foreground">Step {i + 1}</p>
                <p className="mt-1 font-medium">{step.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Common questions</h2>
          <div className="grid gap-3">
            {tool.faqs.map((faq) => (
              <details key={faq.question} className="rounded-lg border border-border bg-card p-4">
                <summary className="cursor-pointer font-medium">{faq.question}</summary>
                <p className="mt-2 text-sm text-muted-foreground">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Related design tools</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <Link key={item.slug} href={toolHref(item.slug)} className="group block">
                <Card className="h-full transition-colors group-hover:bg-muted/40">
                  <CardHeader>
                    <CardTitle className="group-hover:underline">{item.name}</CardTitle>
                    <CardDescription>{item.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
