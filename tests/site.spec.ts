import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import manifest from '../content/manifest.json' with { type: 'json' };

test('all pages and public project permalinks load', async ({ request }) => {
  const routes = ['', 'catalogue', 'mathematics', 'science', 'verification', 'publications',
    'open-research', 'methodology', 'timeline', 'about', 'contact', 'proofs', 'conjectures', 'statistics',
    ...manifest.projects.map(project => 'research/' + project.slug)];
  for (const route of routes) {
    const path = route ? '/' + route + '/' : '/';
    const response = await request.get(path);
    expect(response.ok(), path).toBe(true);
    expect(await response.text(), path).toContain('<h1');
  }
});

test('catalogue supports shareable queries and combined filters', async ({ page }) => {
  await page.goto('/catalogue/?q=ouyang&track=Mathematics');
  await expect(page.locator('.result-line')).toContainText('1 of ' + manifest.projects.length);
  await expect(page.locator('.catalogue-results')).toContainText('restricted sumsets');
  await page.getByRole('combobox', { name: 'Programme', exact: true }).selectOption('Science');
  await expect(page.getByText('No records match these filters.')).toBeVisible();
  await expect(page).toHaveURL(/track=Science/);
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('.catalogue-results li')).toHaveCount(manifest.projects.length);
});

test('mathematics and citations are served from the static export', async ({ page, request }) => {
  await page.goto('/research/rainbow-thresholds/');
  await expect(page.locator('.katex').first()).toBeVisible();
  for (const project of manifest.projects) {
    const citation = await request.get('/cite/' + project.slug + '.bib');
    expect(citation.ok(), project.slug).toBe(true);
    expect(await citation.text()).toContain('@misc{');
  }
});

test('registered verification exposes the precise pinned theorem', async ({ page }) => {
  await page.goto('/verification/');
  const width = page.locator('.paper').filter({ hasText: 'Gowers' }).first();
  await expect(width.getByRole('link', { name: /Permanent registry record/ }).first()).toBeVisible();
  await width.locator('summary').first().click();
  await expect(width.locator('pre')).toContainText('theorem');
});

test('mobile navigation and local colour preference work', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: /open navigation/i }).click();
  await page.getByRole('link', { name: 'Research Catalogue', exact: true }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Complete research catalogue');
  const toggle = page.locator('button[aria-label$="mode"]');
  const previous = await page.locator('html').getAttribute('data-theme');
  await toggle.click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', previous ?? '');
  const theme = await page.locator('html').getAttribute('data-theme');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme!);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

for (const path of ['/', '/catalogue/', '/verification/', '/research/rainbow-thresholds/']) {
  test('axe WCAG audit ' + path, async ({ page }) => {
    await page.goto(path);
    const result = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
    expect(result.violations.map(({id,nodes}) => ({id,targets:nodes.map(n=>n.target)}))).toEqual([]);
  });
}

test('inventory, indexing policy, and feed are consistent', async ({ request }) => {
  const response = await request.get('/research-inventory.json');
  expect(response.ok()).toBe(true);
  expect((await response.json()).projects).toHaveLength(manifest.projects.length);
  const robots = await request.get('/robots.txt');
  const feed = await request.get('/atom.xml');
  expect(feed.ok()).toBe(true);
  expect(await feed.text()).toContain('<title>MathLab Research</title>');
  const production = process.env.MATHLAB_TEST_URL;
  if (production) {
    const origin = new URL(production).origin;
    expect(await robots.text()).toContain('Sitemap: '+origin+'/sitemap.xml');
    expect(await (await request.get('/sitemap.xml')).text()).toContain(origin+'/proofs/');
    const home = await request.get('/');
    expect(await home.text()).toContain(origin+'/share.png');
    expect(await home.text()).toContain('rel="canonical"');
    expect((await request.get('/share.png')).ok()).toBe(true);
  } else {
    expect(await robots.text()).toMatch(/Disallow: \//);
  }
});

test('selected discoveries use the approved order and show the proof and scope', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: 'Selected Discoveries' });
  const cards = section.getByRole('article');
  await expect(cards).toHaveCount(manifest.selectedDiscoveries.length);
  for (const [i, selection] of manifest.selectedDiscoveries.entries()) {
    const project = manifest.projects.find(p=>p.slug===selection.slug)!;
    await expect(cards.nth(i).getByRole('heading')).toHaveText(project.title);
    await expect(cards.nth(i)).toContainText(selection.limit);
    await expect(cards.nth(i).getByRole('link', {name:selection.proofLabel})).toHaveAttribute(
      'href',project.artifacts.find(a=>a.label===selection.proofLabel)!.url);
  }
});

test('catalogue sort works independently of filters and persists in the URL', async ({ page }) => {
  await page.goto('/catalogue/');
  const rows = page.locator('.catalogue-results li');
  const sort = page.getByRole('combobox', { name: 'Sort by' });
  const firstFeatured = manifest.projects.find(
    project => project.slug === manifest.selectedDiscoveries[0].slug,
  );
  expect(firstFeatured).toBeDefined();
  await expect(rows.first().locator('h2')).toContainText(firstFeatured!.title);
  await sort.selectOption('date');
  const dates = await rows.locator('time').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('datetime')));
  expect(dates).toEqual([...dates].sort().reverse());
  await sort.selectOption('verification');
  await expect(rows.first()).toContainText('Kernel checked');
  await sort.selectOption('discipline');
  await expect(rows.first().locator('.row-meta')).toContainText('Additive combinatorics');
  await expect(page).toHaveURL(/sort=discipline/);
  await page.reload();
  await expect(sort).toHaveValue('discipline');
  await page.getByRole('searchbox', {name:'Search research'}).fill('Ouyang');
  await expect(rows).toHaveCount(1);
  await page.getByRole('button', {name:'Clear filters'}).click();
  await expect(rows).toHaveCount(manifest.projects.length);
  await expect(sort).toHaveValue('discipline');
});
