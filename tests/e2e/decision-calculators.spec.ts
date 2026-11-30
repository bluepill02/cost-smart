import { expect, test } from '@playwright/test';
import { DECISION_CALCULATORS } from '../../lib/decision-calculators';

test.beforeEach(async ({ page, baseURL }) => {
  // The calculators do not need the existing site's third-party scripts.
  const origin = new URL(baseURL!).origin;
  await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
});

test('all four calculators are discoverable on home, directory and sitemap', async ({ page }) => {
  await page.goto('/');
  const cards = page.getByRole('region', { name: 'New: everyday decision calculators' });
  for (const tool of DECISION_CALCULATORS)
    await expect(cards.getByRole('link', { name: new RegExp(tool.label) })).toHaveAttribute('href', '/tools/' + tool.slug);
  await page.getByRole('combobox', { name: 'Search calculators' }).fill('EV petrol scooter');
  await expect(page.getByRole('option', { name: /EV vs Petrol Scooter/ })).toBeVisible();
  await page.goto('/calculators');
  for (const tool of DECISION_CALCULATORS)
    await expect(page.locator('#everyday-decisions').getByRole('link', { name: new RegExp(tool.label) })).toBeVisible();
  const sitemap = await page.request.get('/sitemap.xml');
  expect(sitemap.ok()).toBeTruthy();
  const sitemapXml = await sitemap.text();
  for (const tool of DECISION_CALCULATORS) expect(sitemapXml).toContain('/tools/' + tool.slug + '</loc>');
});

const results = ['₹520.00', '₹53,208.89', '₹58.30', '$122.40'];
for (const [index, tool] of DECISION_CALCULATORS.entries()) {
  test(tool.label + ' renders with example, mobile layout and metadata', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 760 });
    const response = await page.goto('/tools/' + tool.slug);
    expect(response?.ok()).toBeTruthy();
    await expect(page.getByRole('heading', { level: 1, name: tool.label })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Calculator results' })).toContainText(results[index]);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp('/tools/' + tool.slug + '$'));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });
}

test('invalid prices show no estimate, while reset restores the EMI example', async ({ page }) => {
  await page.goto('/tools/no-cost-emi-calculator');
  const price = page.getByLabel('Final pay-now price');
  const result = page.getByRole('region', { name: 'Calculator results' });
  await price.fill('');
  await expect(price).toHaveAttribute('aria-invalid', 'true');
  await expect(result).toContainText('Check the highlighted inputs');
  await price.fill('30000');
  await expect(result).toContainText('₹480.00');
  await expect(result).toContainText('less than paying in full');
  await page.getByRole('button', { name: 'Reset example' }).click();
  await expect(result).toContainText('₹520.00');
});

test('changes and edge states recalculate for EV, jobs and API', async ({ page }) => {
  const result = page.getByRole('region', { name: 'Calculator results' });
  await page.goto('/tools/ev-vs-petrol-scooter-calculator');
  await page.getByLabel('Kilometres per year').fill('0');
  await expect(result).toContainText('less with petrol');
  await page.goto('/tools/job-offer-calculator');
  const offerA = page.getByRole('group', { name: 'Offer A' });
  await offerA.getByLabel('Office days per work week').fill('0');
  await expect(result).toContainText('₹73.36');
  await page.goto('/tools/ai-api-cost-calculator');
  await page.getByLabel('Total monthly budget').fill('0');
  await expect(result).toContainText('Fixed costs already exceed budget');
  await expect(result).toContainText('Over your budget by $122.40.');
});
