import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { TOOLS } from '../../lib/tools';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const BASE = '/design';
const TOOL_ROUTES = TOOLS.map((t) => `/${t.slug}/`);
const ALL_ROUTES = ['/', ...TOOL_ROUTES, '/privacy/'];

async function expectNoSeriousViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const severe = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(
    severe.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
  ).toEqual([]);
}

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

for (const route of ALL_ROUTES) {
  test(`smoke: ${route} loads cleanly and passes axe`, async ({ page }) => {
    const errors = trackErrors(page);
    const response = await page.goto(`${BASE}${route}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://oriz.in${BASE}${route}`,
    );

    if (TOOL_ROUTES.includes(route)) {
      const types = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
        nodes.flatMap((n) => {
          const data = JSON.parse(n.textContent ?? '{}') as {
            '@graph'?: { '@type': string }[];
            '@type'?: string;
          };
          return data['@graph'] ? data['@graph'].map((g) => g['@type']) : [data['@type'] ?? ''];
        }),
      );
      expect(types).toEqual(expect.arrayContaining(['WebApplication', 'HowTo', 'FAQPage', 'BreadcrumbList']));
    }

    await expectNoSeriousViolations(page);
    expect(errors).toEqual([]);
  });
}

test('smoke: dark theme passes axe on the contrast tool', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await page.goto(`${BASE}/contrast/`);
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expectNoSeriousViolations(page);
});

test('smoke: unknown route renders the 404 page', async ({ page }) => {
  const response = await page.goto(`${BASE}/does-not-exist/`);
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
  await expectNoSeriousViolations(page);
});

test('color converter: typing a color updates all formats', async ({ page }) => {
  await page.goto(`${BASE}/color/`);
  await page.getByLabel('CSS color value').fill('rgb(255 0 0)');
  await expect(page.getByTestId('format-hex')).toHaveText('#ff0000');
  await expect(page.getByTestId('format-hsl')).toHaveText('hsl(0 100% 50%)');
  await expect(page.getByText('Nearest CSS name: red')).toBeVisible();
});

test('contrast checker: fix raises a failing pair to AA', async ({ page }) => {
  await page.goto(`${BASE}/contrast/`);
  await page.getByLabel('Text color', { exact: true }).fill('#94a3b8');
  await page.getByLabel('Background color', { exact: true }).fill('#ffffff');
  await expect(page.getByTestId('contrast-ratio')).toHaveText('2.56:1');
  await page.getByRole('button', { name: 'Use fix' }).click();
  const ratio = Number.parseFloat((await page.getByTestId('contrast-ratio').textContent()) ?? '0');
  expect(ratio).toBeGreaterThanOrEqual(4.5);
});

test('image palette: sample image gives swatches', async ({ page }) => {
  await page.goto(`${BASE}/image-palette/`);
  await page.getByRole('button', { name: 'Try sample image' }).click();
  await expect(page.getByTestId('extracted-palette')).toBeVisible();
  await expect(page.getByTestId('extracted-palette').getByText('% of image').first()).toBeVisible();
});

test('palette generator: shuffle keeps locked colors', async ({ page }) => {
  await page.goto(`${BASE}/palette/`);
  const slot = page.getByTestId('random-swatches').locator('button[aria-label^="Copy"]').nth(1);
  const before = await slot.getAttribute('aria-label');
  await page.getByRole('button', { name: 'Lock slot 2' }).click();
  await page.getByRole('button', { name: 'Shuffle unlocked' }).click();
  await expect(
    page.getByTestId('random-swatches').locator('button[aria-label^="Copy"]').nth(1),
  ).toHaveAttribute('aria-label', (before ?? '').replace('Copy ', 'Copy Locked ').replace(/Slot \d+ /, ''));
});

test('favicon generator: downloads a ZIP', async ({ page }) => {
  await page.goto(`${BASE}/favicon/`);
  await page.getByLabel('Letters or emoji (1 to 3 chars)').fill('DZ');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download favicons.zip' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe('favicons.zip');
});

test('brand kit: offline build updates the palette without AI', async ({ page }) => {
  await page.goto(`${BASE}/brand-kit/`);
  await page.getByRole('button', { name: 'rustic coffee bakery with warm wood' }).click();
  await expect(page.getByText(/Matched offline keywords: .*coffee/)).toBeVisible();
  await expect(page.getByTestId('brand-palette').locator('span.font-mono')).toHaveCount(5);
});
