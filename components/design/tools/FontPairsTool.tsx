'use client';

import { DownloadIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FONT_PAIRS, googleFontsUrl, PAIR_MOODS, type PairMood, pairCss } from '@/lib/fonts';
import { CopyButton } from '../shared';

const LINK_ID = 'oriz-design-font-pairs-css';

export function FontPairsTool() {
  const [mood, setMood] = useState<PairMood | 'all'>('all');
  const [loaded, setLoaded] = useState(false);
  const [heading, setHeading] = useState('Design with clear contrast and calm spacing');
  const [body, setBody] = useState(
    'Good font pairs separate display headings from long reading text. Every pair here uses the SIL Open Font License.',
  );

  const visible = useMemo(
    () => (mood === 'all' ? FONT_PAIRS : FONT_PAIRS.filter((p) => p.mood === mood)),
    [mood],
  );

  useEffect(() => {
    if (!loaded) return;
    const href = googleFontsUrl(visible);
    let link = document.getElementById(LINK_ID) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.id = LINK_ID;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    link.href = href;
  }, [loaded, visible]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Filter and preview</CardTitle>
            <CardDescription>
              Nothing is fetched from Google Fonts until you press Load previews.
            </CardDescription>
          </div>
          <Button type="button" variant={loaded ? 'secondary' : 'default'} onClick={() => setLoaded(true)}>
            <DownloadIcon aria-hidden="true" />
            <span>{loaded ? 'Previews loaded' : 'Load previews from Google Fonts'}</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
            <legend className="sr-only">Filter by mood</legend>
            <Button
              type="button"
              size="sm"
              variant={mood === 'all' ? 'default' : 'outline'}
              onClick={() => setMood('all')}
            >
              All ({FONT_PAIRS.length})
            </Button>
            {PAIR_MOODS.map((m) => (
              <Button
                key={m.id}
                type="button"
                size="sm"
                variant={mood === m.id ? 'default' : 'outline'}
                onClick={() => setMood(m.id)}
              >
                {m.label}
              </Button>
            ))}
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="fp-heading">Sample heading</Label>
              <Input id="fp-heading" value={heading} onChange={(e) => setHeading(e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="fp-body">Sample body</Label>
              <Input id="fp-body" value={body} onChange={(e) => setBody(e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2" data-testid="font-pairs-grid">
        {visible.map((pair) => (
          <Card key={pair.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <div>
                <CardTitle>
                  {pair.heading} + {pair.body}
                </CardTitle>
                <CardDescription>{pair.useFor}</CardDescription>
              </div>
              <Badge variant="secondary">{pair.mood}</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-4">
                <p
                  style={{
                    fontFamily: loaded ? `'${pair.heading}', system-ui, serif` : undefined,
                    fontWeight: pair.headingWeight,
                  }}
                  className="text-2xl leading-snug"
                >
                  {heading}
                </p>
                <p
                  style={{
                    fontFamily: loaded ? `'${pair.body}', system-ui, sans-serif` : undefined,
                  }}
                  className="text-sm leading-relaxed text-muted-foreground"
                >
                  {body}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">{pair.why}</p>
              <div className="flex justify-end">
                <CopyButton text={pairCss(pair)} label="Copy CSS" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
