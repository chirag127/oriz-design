// Curated font pairs (written at build time, no AI). Every family is on Google Fonts under the SIL Open Font
// License, so it is free for commercial use. Fonts load from Google Fonts only after the user taps "Load previews".

export type PairMood = 'clean' | 'editorial' | 'friendly' | 'technical' | 'elegant' | 'bold' | 'indian';

export interface FontPair {
  readonly id: string;
  readonly heading: string;
  readonly body: string;
  readonly mood: PairMood;
  readonly headingWeight: number;
  readonly why: string;
  readonly useFor: string;
}

export const PAIR_MOODS: readonly { id: PairMood; label: string }[] = [
  { id: 'clean', label: 'Clean and modern' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'friendly', label: 'Friendly' },
  { id: 'technical', label: 'Technical' },
  { id: 'elegant', label: 'Elegant' },
  { id: 'bold', label: 'Bold' },
  { id: 'indian', label: 'Indian scripts' },
];

export const FONT_PAIRS: readonly FontPair[] = [
  {
    id: 'inter-source-serif',
    heading: 'Inter',
    body: 'Source Serif 4',
    mood: 'clean',
    headingWeight: 700,
    why: 'A neutral sans heading over a sturdy text serif gives clear contrast in shape but not in mood.',
    useFor: 'Blogs, documentation, reports',
  },
  {
    id: 'manrope-inter',
    heading: 'Manrope',
    body: 'Inter',
    mood: 'clean',
    headingWeight: 800,
    why: 'Manrope has geometric curves for headings; Inter is tuned for small text on screens.',
    useFor: 'SaaS sites, dashboards, apps',
  },
  {
    id: 'dm-sans-dm-serif',
    heading: 'DM Serif Display',
    body: 'DM Sans',
    mood: 'editorial',
    headingWeight: 400,
    why: 'Both come from the same foundry, so x-heights and spacing match closely.',
    useFor: 'Magazines, landing pages, portfolios',
  },
  {
    id: 'playfair-source-sans',
    heading: 'Playfair Display',
    body: 'Source Sans 3',
    mood: 'editorial',
    headingWeight: 700,
    why: 'High-contrast serif headings feel classic; a humanist sans keeps body text easy to read.',
    useFor: 'Editorial, food, travel',
  },
  {
    id: 'fraunces-work-sans',
    heading: 'Fraunces',
    body: 'Work Sans',
    mood: 'editorial',
    headingWeight: 700,
    why: 'Fraunces has soft, warm serif shapes; Work Sans is plain and wide, so it does not compete.',
    useFor: 'Food, lifestyle, small brands',
  },
  {
    id: 'nunito-nunito-sans',
    heading: 'Nunito',
    body: 'Nunito Sans',
    mood: 'friendly',
    headingWeight: 800,
    why: 'Rounded headings feel warm; the sans body version has the same skeleton without rounded ends.',
    useFor: 'Kids, education, health apps',
  },
  {
    id: 'poppins-lora',
    heading: 'Poppins',
    body: 'Lora',
    mood: 'friendly',
    headingWeight: 600,
    why: 'A geometric sans heading with a calm, slightly calligraphic text serif.',
    useFor: 'Personal sites, coaching, events',
  },
  {
    id: 'quicksand-open-sans',
    heading: 'Quicksand',
    body: 'Open Sans',
    mood: 'friendly',
    headingWeight: 700,
    why: 'Light, round headings; Open Sans is one of the most tested body faces on the web.',
    useFor: 'Wellness, cafes, community groups',
  },
  {
    id: 'space-grotesk-ibm-plex',
    heading: 'Space Grotesk',
    body: 'IBM Plex Sans',
    mood: 'technical',
    headingWeight: 700,
    why: 'Quirky grotesk headings and an engineered body face; pair with IBM Plex Mono for code.',
    useFor: 'Developer tools, startups, tech blogs',
  },
  {
    id: 'jetbrains-inter',
    heading: 'JetBrains Mono',
    body: 'Inter',
    mood: 'technical',
    headingWeight: 700,
    why: 'Monospace headings signal code; Inter keeps long text readable.',
    useFor: 'Docs, changelogs, terminals',
  },
  {
    id: 'cormorant-montserrat',
    heading: 'Cormorant Garamond',
    body: 'Montserrat',
    mood: 'elegant',
    headingWeight: 600,
    why: 'Delicate Garamond-style headings with a wide geometric sans for contrast.',
    useFor: 'Weddings, jewelry, hotels',
  },
  {
    id: 'libre-baskerville-raleway',
    heading: 'Libre Baskerville',
    body: 'Raleway',
    mood: 'elegant',
    headingWeight: 700,
    why: 'A bookish serif heading over a slim, stylish sans.',
    useFor: 'Law firms, consultancies, authors',
  },
  {
    id: 'bebas-roboto',
    heading: 'Bebas Neue',
    body: 'Roboto',
    mood: 'bold',
    headingWeight: 400,
    why: 'A tall, condensed all-caps headline face with a familiar body face.',
    useFor: 'Posters, sports, events',
  },
  {
    id: 'archivo-black-archivo',
    heading: 'Archivo Black',
    body: 'Archivo',
    mood: 'bold',
    headingWeight: 400,
    why: 'One family in two weights: heavy headlines, matching body text.',
    useFor: 'Campaigns, shops, news',
  },
  {
    id: 'mukta-hind',
    heading: 'Mukta',
    body: 'Hind',
    mood: 'indian',
    headingWeight: 700,
    why: 'Both cover Devanagari and Latin, so Hindi and English text sit well together.',
    useFor: 'Hindi and English sites',
  },
  {
    id: 'baloo-noto-sans',
    heading: 'Baloo 2',
    body: 'Noto Sans',
    mood: 'indian',
    headingWeight: 700,
    why: 'Friendly Devanagari headings; Noto Sans has matching families for most Indian scripts.',
    useFor: 'Education, local businesses, government info',
  },
  {
    id: 'tiro-devanagari-poppins',
    heading: 'Tiro Devanagari Hindi',
    body: 'Poppins',
    mood: 'indian',
    headingWeight: 400,
    why: 'A traditional book-style Devanagari heading with a geometric sans that also covers Devanagari.',
    useFor: 'Literature, culture, festivals',
  },
];

/** The Google Fonts CSS2 URL for the given pairs (only the weights the preview uses). */
export function googleFontsUrl(pairs: readonly FontPair[]): string {
  const families = new Map<string, Set<number>>();
  for (const p of pairs) {
    families.set(p.heading, (families.get(p.heading) ?? new Set()).add(p.headingWeight));
    families.set(p.body, (families.get(p.body) ?? new Set()).add(400).add(700));
  }
  const params = [...families.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, weights]) => {
      const list = [...weights].sort((a, b) => a - b).join(';');
      return `family=${name.replaceAll(' ', '+')}:wght@${list}`;
    });
  return `https://fonts.googleapis.com/css2?${params.join('&')}&display=swap`;
}

export function pairCss(pair: FontPair): string {
  return [
    `/* ${pair.heading} + ${pair.body} (SIL Open Font License) */`,
    `@import url('${googleFontsUrl([pair])}');`,
    ':root {',
    `  --font-heading: '${pair.heading}', ui-serif, Georgia, serif;`,
    `  --font-body: '${pair.body}', ui-sans-serif, system-ui, sans-serif;`,
    '}',
    `h1, h2, h3 { font-family: var(--font-heading); font-weight: ${pair.headingWeight}; }`,
    'body { font-family: var(--font-body); }',
    '',
  ].join('\n');
}
