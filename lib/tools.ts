// The one list of tools. Sidebar, home page, sitemap, tool pages and e2e routes all read it.
// Copy is written at build time (no AI): intro, how-to steps and FAQ answers shown on each page.

export type ToolGroup = 'color' | 'accessibility' | 'type' | 'css' | 'brand';

export const TOOL_GROUPS: readonly { id: ToolGroup; title: string }[] = [
  { id: 'color', title: 'Color' },
  { id: 'accessibility', title: 'Accessibility' },
  { id: 'type', title: 'Typography' },
  { id: 'css', title: 'CSS effects' },
  { id: 'brand', title: 'Brand and icons' },
];

export interface ToolStep {
  readonly name: string;
  readonly text: string;
}

export interface ToolFaq {
  readonly question: string;
  readonly answer: string;
}

export interface Tool {
  readonly slug: string;
  readonly name: string;
  readonly shortName: string;
  readonly group: ToolGroup;
  readonly title: string;
  readonly description: string;
  readonly intro: string;
  readonly keywords: readonly string[];
  readonly steps: readonly ToolStep[];
  readonly faqs: readonly ToolFaq[];
  /** False hides the ad slot (pages with an AI answer panel). */
  readonly ads?: boolean;
}

export const TOOLS: readonly Tool[] = [
  {
    slug: 'color',
    name: 'Color converter',
    shortName: 'Color converter',
    group: 'color',
    title: 'Color converter: HEX, RGB, HSL, OKLCH and OKLab',
    description:
      'Convert any CSS color between HEX, RGB, HSL, OKLCH and OKLab, see the nearest named color and the best text color. Free, in your browser.',
    intro:
      'Paste any CSS color or pick one. The converter shows it in five formats, finds the closest CSS named color, and tells you whether black or white text reads better on it.',
    keywords: ['hex to rgb', 'rgb to hsl', 'oklch converter', 'color picker', 'css color'],
    steps: [
      {
        name: 'Enter a color',
        text: 'Type a value such as #3b82f6, rgb(59 130 246) or oklch(0.62 0.19 260), or use the picker.',
      },
      { name: 'Read the formats', text: 'The HEX, RGB, HSL, OKLCH and OKLab values update as you type.' },
      { name: 'Copy', text: 'Press Copy next to the format you need and paste it into your CSS.' },
    ],
    faqs: [
      {
        question: 'What is OKLCH?',
        answer:
          'OKLCH describes a color by lightness, chroma (colorfulness) and hue. Equal steps in OKLCH look like equal steps to the eye, which makes it good for palettes. All current browsers support oklch() in CSS.',
      },
      {
        question: 'Why does my OKLCH color change when I copy the HEX value?',
        answer:
          'Some OKLCH colors are outside the sRGB range that HEX can store. The tool maps them to the nearest sRGB color by lowering chroma, so the HEX value is the closest displayable match.',
      },
      {
        question: 'Is my color data sent anywhere?',
        answer: 'No. All conversion runs in your browser with the open-source culori library.',
      },
    ],
  },
  {
    slug: 'palette',
    name: 'Palette generator',
    shortName: 'Palette generator',
    group: 'color',
    title: 'Color palette generator: harmonies, tints, shades and random palettes',
    description:
      'Make color palettes from one base color: complementary, analogous, triadic, tetradic and monochromatic harmonies in OKLCH, tints and shades, or a random palette with locks.',
    intro:
      'Start from one base color and get color-theory harmonies, a tint and shade ramp, or press Shuffle for a random palette. Lock the colors you like and shuffle the rest.',
    keywords: ['color palette generator', 'color harmony', 'complementary colors', 'tints and shades'],
    steps: [
      { name: 'Pick a base color', text: 'Choose the main brand or accent color.' },
      {
        name: 'Choose a harmony',
        text: 'Pick complementary, analogous, triadic, tetradic, split complementary or monochromatic.',
      },
      { name: 'Export', text: 'Copy single HEX values, or copy the whole palette as CSS custom properties.' },
    ],
    faqs: [
      {
        question: 'Why are the harmonies computed in OKLCH and not HSL?',
        answer:
          'Rotating the hue in HSL changes how light a color looks: yellow at 50% lightness looks much brighter than blue. OKLCH keeps perceived lightness the same while the hue turns, so harmony colors look balanced.',
      },
      {
        question: 'How do locks work in the random palette?',
        answer: 'Locked colors stay in place. Shuffle replaces only the unlocked colors.',
      },
      {
        question: 'Can I use these palettes commercially?',
        answer: 'Yes. Colors are not copyrightable, and the tool adds no license terms to its output.',
      },
    ],
  },
  {
    slug: 'image-palette',
    name: 'Palette from image',
    shortName: 'Image palette',
    group: 'color',
    title: 'Extract a color palette from an image (k-means)',
    description:
      'Upload a photo or screenshot and extract its main colors with k-means clustering in OKLab. Shows how much of the image each color covers. Runs on your device.',
    intro:
      'Drop an image to find its main colors. The tool groups pixels with k-means clustering in the OKLab color space, so colors that look alike end up together.',
    keywords: ['extract colors from image', 'image color palette', 'color picker from image', 'k-means'],
    steps: [
      { name: 'Add an image', text: 'Drop a PNG, JPEG, WebP or GIF, or press the button to choose one.' },
      { name: 'Set the count', text: 'Choose how many colors to find, from 2 to 12.' },
      { name: 'Copy the colors', text: 'Copy single colors or the whole list as CSS variables.' },
    ],
    faqs: [
      {
        question: 'Is my image uploaded?',
        answer: 'No. The image is read and analyzed inside your browser. It never leaves your device.',
      },
      {
        question: 'Why do I get slightly different colors from other tools?',
        answer:
          'Tools differ in how they sample pixels and measure distance. This one samples up to 12,000 pixels and measures distance in OKLab, which follows human perception more closely than RGB.',
      },
      {
        question: 'Are transparent pixels counted?',
        answer: 'No. Pixels that are more than half transparent are skipped.',
      },
    ],
  },
  {
    slug: 'scale',
    name: 'Color scale generator',
    shortName: 'Color scale',
    group: 'color',
    title: 'Color scale generator: 50 to 950 shades for Tailwind and design tokens',
    description:
      'Turn one color into an 11-step 50 to 950 scale with even OKLCH lightness. Export as Tailwind v4 theme variables, CSS custom properties or JSON tokens.',
    intro:
      'Design systems need a full range of shades for backgrounds, borders and text. Enter one color and get an 11-step scale from 50 (lightest) to 950 (darkest), with contrast on white and black for each step.',
    keywords: ['tailwind color scale', 'color shades generator', 'design tokens', 'oklch scale'],
    steps: [
      { name: 'Enter a color', text: 'Use your brand color. It does not have to sit at step 500.' },
      { name: 'Name the scale', text: 'Type a token name such as brand or primary.' },
      { name: 'Export', text: 'Copy Tailwind v4 @theme variables, plain CSS variables or JSON.' },
    ],
    faqs: [
      {
        question: 'Does this match the Tailwind default palette?',
        answer:
          'It uses the same 50 to 950 step names and a similar OKLCH lightness curve, but the exact values are computed from your color.',
      },
      {
        question: 'Which steps are safe for text?',
        answer:
          'The table shows the contrast of every step on white and on black. Steps at 4.5:1 or more pass WCAG AA for normal text.',
      },
      {
        question: 'Why does chroma drop at the ends?',
        answer:
          'Very light and very dark colors cannot be very colorful inside the sRGB range, so chroma tapers toward 50 and 950 to stay displayable.',
      },
    ],
  },
  {
    slug: 'gradient',
    name: 'Gradient generator',
    shortName: 'Gradient generator',
    group: 'color',
    title: 'CSS gradient generator: linear, radial and conic in OKLCH',
    description:
      'Build linear, radial and conic CSS gradients with any number of color stops, mixed in OKLCH, OKLab or sRGB. Live preview and copy-ready CSS.',
    intro:
      'Add color stops, move them, and choose the gradient type and angle. Mixing in OKLCH or OKLab avoids the gray, muddy middle that plain sRGB gradients often have.',
    keywords: ['css gradient generator', 'linear gradient', 'conic gradient', 'oklch gradient'],
    steps: [
      {
        name: 'Set the stops',
        text: 'Pick a color and a position for each stop. Add or remove stops as needed.',
      },
      {
        name: 'Pick type and space',
        text: 'Choose linear, radial or conic, the angle, and the color space to mix in.',
      },
      { name: 'Copy the CSS', text: 'Copy the background-image declaration into your stylesheet.' },
    ],
    faqs: [
      {
        question: 'Do browsers support "in oklch" in gradients?',
        answer:
          'Yes. Current Chrome, Edge, Firefox and Safari support color interpolation methods in gradients. Older browsers ignore the declaration, so keep a plain fallback if you support them.',
      },
      {
        question: 'Why does my blue to yellow gradient look gray in sRGB?',
        answer:
          'In sRGB the midpoint of two opposite colors is close to gray. OKLCH moves around the hue circle instead, so the middle stays colorful.',
      },
      {
        question: 'How many stops can I add?',
        answer: 'Up to eight in this tool. CSS itself has no fixed limit.',
      },
    ],
  },
  {
    slug: 'contrast',
    name: 'Contrast checker and fixer',
    shortName: 'Contrast checker',
    group: 'accessibility',
    title: 'WCAG contrast checker with automatic fix',
    description:
      'Check text and background colors against WCAG 2.2 AA and AAA, and get the closest passing color with one click. Free accessibility tool, runs in your browser.',
    intro:
      'Enter a text color and a background color. The checker shows the contrast ratio and the WCAG results. If the pair fails, it suggests the nearest color that passes, keeping the same hue.',
    keywords: ['contrast checker', 'wcag contrast', 'color contrast fix', 'accessible colors'],
    steps: [
      { name: 'Enter two colors', text: 'Set the text color and the background color.' },
      {
        name: 'Read the result',
        text: 'Check the ratio against AA (4.5:1), AA large text (3:1) and AAA (7:1).',
      },
      {
        name: 'Fix it',
        text: 'Pick a target and press Use fix to replace the text color with the closest passing one.',
      },
    ],
    faqs: [
      {
        question: 'What contrast does WCAG require?',
        answer:
          'WCAG 2.2 level AA asks for 4.5:1 for normal text and 3:1 for large text (24 px, or 18.66 px bold) and for interface parts. Level AAA asks for 7:1 and 4.5:1.',
      },
      {
        question: 'How does the fix work?',
        answer:
          'It keeps the hue and chroma of your text color and moves only its OKLCH lightness, darker or lighter, until the ratio reaches the target. It then picks the direction that changes the color least.',
      },
      {
        question: 'Does this use the new APCA method?',
        answer:
          'No. It uses the WCAG 2.x ratio, which is what current law and audits refer to. APCA is still a draft for WCAG 3.',
      },
    ],
  },
  {
    slug: 'color-blind',
    name: 'Color-blind simulator',
    shortName: 'Color-blind simulator',
    group: 'accessibility',
    title: 'Color-blind simulator for palettes and images',
    description:
      'See your palette or image as people with protanopia, deuteranopia, tritanopia or achromatopsia see it. Uses the Machado 2009 model. Files stay on your device.',
    intro:
      'About 1 in 12 men and 1 in 200 women have some color vision deficiency. Check that your colors still differ for them: enter a palette or drop an image, and compare the four simulations side by side.',
    keywords: ['color blind simulator', 'deuteranopia', 'protanopia', 'color blindness test palette'],
    steps: [
      {
        name: 'Add colors or an image',
        text: 'Type a list of colors, or drop an image such as a chart or screenshot.',
      },
      { name: 'Compare', text: 'Look at each simulation and check that important colors stay apart.' },
      { name: 'Adjust', text: 'If two colors merge, change their lightness, not only their hue.' },
    ],
    faqs: [
      {
        question: 'How accurate is the simulation?',
        answer:
          'It uses the Machado, Oliveira and Fernandes (2009) model at full severity, a common reference. Real vision varies from person to person, so treat it as a guide.',
      },
      {
        question: 'Which type should I test first?',
        answer: 'Deuteranopia and protanopia (red-green) are by far the most common. Test those first.',
      },
      {
        question: 'Is my image uploaded?',
        answer: 'No. The image is processed with a canvas in your browser.',
      },
    ],
  },
  {
    slug: 'type-scale',
    name: 'Type scale generator',
    shortName: 'Type scale',
    group: 'type',
    title: 'Modular type scale generator with fluid clamp() CSS',
    description:
      'Make a modular type scale from a base size and ratio, preview it, and export rem values or fluid clamp() CSS that grows from phone to desktop.',
    intro:
      'A type scale gives every heading size a fixed ratio to the next, so text sizes feel related. Pick a base size and a ratio, and optionally a larger desktop base for fluid sizes.',
    keywords: ['type scale', 'modular scale', 'fluid typography', 'css clamp font size'],
    steps: [
      { name: 'Set the base', text: 'Choose the body text size in pixels, usually 16.' },
      {
        name: 'Choose a ratio',
        text: 'Smaller ratios such as 1.2 suit apps; larger ones such as 1.333 suit articles.',
      },
      { name: 'Export', text: 'Copy rem variables, or turn on fluid sizes to get clamp() values.' },
    ],
    faqs: [
      {
        question: 'Which ratio should I use?',
        answer:
          'Dense interfaces work well with 1.125 to 1.25. Articles and landing pages often use 1.25 to 1.5. Larger ratios make big jumps between headings.',
      },
      {
        question: 'What does fluid mean here?',
        answer:
          'Each size becomes a CSS clamp() that grows smoothly from the phone value at 360 px width to the desktop value at 1280 px width.',
      },
      {
        question: 'Why rem and not px?',
        answer:
          'rem follows the reader’s browser font size setting, which helps people who need larger text.',
      },
    ],
  },
  {
    slug: 'font-pairs',
    name: 'Font pairing ideas',
    shortName: 'Font pairs',
    group: 'type',
    title: 'Font pairing ideas with free Google Fonts',
    description:
      'Curated heading and body font pairs, all free under the SIL Open Font License, including pairs for Hindi and Devanagari. Preview with your own text and copy the CSS.',
    intro:
      'Seventeen tested pairs of a heading font and a body font, grouped by mood. Every font is free for commercial use. Previews load the fonts from Google Fonts only when you ask.',
    keywords: ['font pairing', 'google fonts pairs', 'devanagari fonts', 'heading and body fonts'],
    steps: [
      {
        name: 'Pick a mood',
        text: 'Filter by clean, editorial, friendly, technical, elegant, bold or Indian scripts.',
      },
      { name: 'Preview', text: 'Press Load previews, then type your own heading and text.' },
      { name: 'Copy the CSS', text: 'Copy the @import and font-family rules for the pair you like.' },
    ],
    faqs: [
      {
        question: 'Are these fonts free for commercial use?',
        answer: 'Yes. Every family listed is published on Google Fonts under the SIL Open Font License 1.1.',
      },
      {
        question: 'Why do previews need a tap?',
        answer:
          'Loading fonts contacts Google Fonts servers. The page waits for your tap so nothing is loaded from a third party without your choice.',
      },
      {
        question: 'Can I self-host the fonts?',
        answer:
          'Yes. The Open Font License allows it. Download the files from Google Fonts and serve them yourself.',
      },
    ],
  },
  {
    slug: 'shadow',
    name: 'Box shadow generator',
    shortName: 'Box shadow',
    group: 'css',
    title: 'CSS box shadow generator with smooth layered shadows',
    description:
      'Design CSS box-shadow with several layers, inset shadows and a smooth layered preset. Live preview on light and dark, copy-ready CSS.',
    intro:
      'Real shadows fade softly. Stacking a few shadow layers, each twice the size of the last, looks far more natural than one big blur. Start from the smooth preset or edit each layer.',
    keywords: ['box shadow generator', 'css shadow', 'layered shadow', 'smooth shadow'],
    steps: [
      { name: 'Start from a preset', text: 'Set the number of layers, the distance and the strength.' },
      {
        name: 'Fine tune',
        text: 'Edit offset, blur, spread, color and opacity of any layer, or make it inset.',
      },
      { name: 'Copy the CSS', text: 'Copy the box-shadow declaration.' },
    ],
    faqs: [
      {
        question: 'Do many shadow layers slow the page?',
        answer:
          'A handful of layers is fine. Avoid animating large layered shadows on many elements at once.',
      },
      {
        question: 'Why use a tinted shadow color?',
        answer:
          'A shadow tinted with the background hue looks more natural than pure black, especially on colored surfaces.',
      },
      {
        question: 'Do shadows work in dark mode?',
        answer: 'They are harder to see on dark backgrounds. Use stronger opacity or a lighter border there.',
      },
    ],
  },
  {
    slug: 'radius',
    name: 'Border radius generator',
    shortName: 'Border radius',
    group: 'css',
    title: 'CSS border radius generator with blob shapes',
    description:
      'Set each corner of a CSS border-radius in px, rem or percent, or make organic blob shapes with 8-value elliptical radii. Copy the shortest CSS.',
    intro:
      'Round all corners equally, set each one, or switch to blob mode to shape organic forms with elliptical corners. The tool always writes the shortest valid shorthand.',
    keywords: ['border radius generator', 'css border-radius', 'blob shape css', 'rounded corners'],
    steps: [
      { name: 'Choose a mode', text: 'Pick corners for normal rounding or blob for organic shapes.' },
      { name: 'Drag the sliders', text: 'Set each corner, or link them to move together.' },
      { name: 'Copy the CSS', text: 'Copy the border-radius declaration.' },
    ],
    faqs: [
      {
        question: 'What does the slash in border-radius mean?',
        answer:
          'Values before the slash set the horizontal radius of each corner and values after it set the vertical radius. Different values make elliptical corners.',
      },
      {
        question: 'Should I use px or rem?',
        answer:
          'rem scales with the user’s font size. px stays fixed. Percent depends on the element size and suits circles and blobs.',
      },
      {
        question: 'How do I make a perfect circle?',
        answer: 'Use a square element with border-radius: 50%.',
      },
    ],
  },
  {
    slug: 'brand-kit',
    name: 'Brand kit builder',
    shortName: 'Brand kit',
    group: 'brand',
    title: 'Brand kit builder: palette, fonts and tokens from a description',
    description:
      'Describe your brand in a few words and get a five-color palette with checked contrast, a font pair and CSS or JSON design tokens. Optional AI suggestions.',
    intro:
      'Type a few words about your brand. The builder maps them to hues and moods without AI, checks which color pairs are readable, suggests a font pair and exports design tokens. An optional AI assist can suggest colors too.',
    keywords: ['brand kit generator', 'brand color palette', 'design tokens generator', 'brand fonts'],
    steps: [
      {
        name: 'Describe the brand',
        text: 'For example "calm ocean tech startup" or "rustic coffee bakery".',
      },
      { name: 'Adjust', text: 'Edit any color, pick a different font pair, and check the readable pairs.' },
      { name: 'Export', text: 'Copy the kit as CSS custom properties or as JSON design tokens.' },
    ],
    faqs: [
      {
        question: 'Does the brand kit need AI?',
        answer:
          'No. The palette comes from a fixed list of keywords and moods, so it works offline and always gives the same result. The AI assist is optional.',
      },
      {
        question: 'Where does the AI assist send my text?',
        answer:
          'Only the description you typed goes to the AI service chosen in your Oriz AI settings, after you agree once. Suggested colors are checked for contrast in your browser.',
      },
      {
        question: 'Can I trademark these colors or fonts?',
        answer:
          'The fonts are open source and the colors are generic, so they are not unique to you. A logo and name are what you would register as a trademark.',
      },
    ],
    ads: false,
  },
  {
    slug: 'favicon',
    name: 'Favicon generator',
    shortName: 'Favicon generator',
    group: 'brand',
    title: 'Favicon generator: ICO, PNG, Apple touch icon and manifest',
    description:
      'Make a favicon from letters, an emoji or an image. Download a ZIP with favicon.ico, PNG sizes from 16 to 512, an Apple touch icon, a web manifest and the HTML tags.',
    intro:
      'Create a site icon from text or an emoji on a colored shape, or from your own logo image. Everything is drawn on a canvas in your browser and packed into one ZIP.',
    keywords: ['favicon generator', 'ico generator', 'apple touch icon', 'favicon from text'],
    steps: [
      {
        name: 'Choose the source',
        text: 'Type one or two letters or an emoji, or drop a square logo image.',
      },
      { name: 'Style it', text: 'Pick the shape, background and text colors.' },
      {
        name: 'Download',
        text: 'Download the ZIP, copy the files to your site root and paste the HTML tags into the head.',
      },
    ],
    faqs: [
      {
        question: 'Which sizes are included?',
        answer:
          'favicon.ico with 16, 32 and 48 px images, PNGs at 16, 32 and 48 px, a 180 px Apple touch icon, and 192 and 512 px icons for the web manifest.',
      },
      {
        question: 'Is my logo uploaded?',
        answer: 'No. The image is drawn on a canvas in your browser and the ZIP is built on your device.',
      },
      {
        question: 'Do I still need favicon.ico?',
        answer:
          'Most browsers use the PNG or SVG links, but some tools and old browsers still request /favicon.ico, so it is worth including.',
      },
    ],
  },
];

export function toolHref(slug: string): string {
  return `/${slug}/`;
}

export function getTool(slug: string): Tool {
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  return tool;
}

export function relatedTools(slug: string, count = 3): Tool[] {
  const tool = getTool(slug);
  const same = TOOLS.filter((t) => t.group === tool.group && t.slug !== slug);
  const others = TOOLS.filter((t) => t.group !== tool.group);
  return [...same, ...others].slice(0, count);
}
