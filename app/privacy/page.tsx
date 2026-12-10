import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/shell/Breadcrumbs';
import { ORIGIN, pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Privacy policy',
  description:
    'How Oriz Design handles your data: colors, images and logos are processed in your browser and are never uploaded.',
  path: '/privacy/',
});

export default function PrivacyPage() {
  return (
    <article className="max-w-3xl space-y-6">
      <Breadcrumbs
        items={[{ title: 'Oriz', href: `${ORIGIN}/` }, { title: 'Design', href: '/' }, { title: 'Privacy' }]}
      />
      <h1 className="text-3xl font-bold tracking-tight">Privacy policy</h1>
      <p className="text-muted-foreground">Last updated: 11 December 2026.</p>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Your files stay on your device</h2>
        <p>
          Every design tool runs inside your browser. Images you drop into the image palette, color-blind
          simulator or favicon generator are read with a canvas on your device. They are never uploaded.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Fonts from Google Fonts</h2>
        <p>
          The font pairs page loads font files from Google Fonts only after you press Load previews. Google
          then receives your IP address and browser details, as with any font request.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Optional AI assist</h2>
        <p>
          The brand kit page has an optional AI assist button. When you press it and agree once, only the
          short description you typed is sent to the AI service chosen in your Oriz AI settings. Some of those
          services may store or read prompts, so do not enter private data. Everything else works without AI.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Analytics and ads</h2>
        <p>
          We count visits with Cloudflare Web Analytics, which sets no cookies. Other analytics load only if
          you accept them in the privacy choices banner. Ads, when shown, appear below the tools and never in
          AI answer areas. You can change your choice at any time with the Privacy choices button in the
          footer.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Contact</h2>
        <p>
          Questions about privacy can be raised on the project&apos;s{' '}
          <a className="underline" href="https://github.com/chirag127/oriz-design/issues">
            GitHub issues page
          </a>
          .
        </p>
      </section>
    </article>
  );
}
