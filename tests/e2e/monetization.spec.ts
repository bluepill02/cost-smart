import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
});

test('the new service is reachable from home and a business calculator, including on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Turn your spreadsheet into a tool customers can use.' })).toBeVisible();
  await page.getByRole('link', { name: 'See how custom builds work' }).click();
  await expect(page).toHaveURL(/\/custom-calculators$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('spreadsheet');
  await expect(page.getByRole('link', { name: /Discuss your project on Contra/ })).toHaveAttribute('href', 'https://contra.com/bluepill_tvbhdk9g');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.goto('/shipping-cost-calculator');
  await expect(page.getByRole('link', { name: 'Explore custom builds' })).toHaveAttribute('href', '/custom-calculators');
  const sitemap = await page.request.get('/sitemap.xml');
  expect(await sitemap.text()).toContain('/custom-calculators</loc>');
});

test('display ads and ad-block nags are absent on formerly ad-supported pages', async ({ page }) => {
  const attemptedAds: string[] = [];
  page.on('request', request => {
    if (/googlesyndication|doubleclick\.net/.test(request.url())) attemptedAds.push(request.url());
  });
  for (const route of ['/', '/calculators', '/loan-calculator', '/in/emi-calculator', '/home-loan-calculator', '/blog/how-to-use-emi-calculator', '/pricing']) {
    expect((await page.goto(route))?.ok()).toBeTruthy();
    await expect(page.locator('ins.adsbygoogle, [data-ad-client], script[src*="googlesyndication"]')).toHaveCount(0);
    await expect(page.getByText(/Ad Loading|Ad Space|Go Ad-Free with Pro|Sponsored Content/)).toHaveCount(0);
  }
  expect(attemptedAds).toEqual([]);
  expect((await page.request.get('/ads.txt')).status()).toBe(404);
});

test('project-intent tracking does not include visitor inputs and requires consent', async ({ page }) => {
  await page.goto('/custom-calculators');
  await page.waitForFunction(() => typeof window.gtag === 'function');
  await page.evaluate(() => {
    document.querySelector('a[href="https://contra.com/bluepill_tvbhdk9g"]')?.addEventListener('click', event => event.preventDefault());
    window.localStorage.setItem('costsmart-cookie-consent', 'rejected');
  });
  const click = page.getByRole('link', { name: /Discuss your project on Contra/ });
  const events = () => page.evaluate(() => {
    const data = (window as typeof window & { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? [];
    return Array.from(data).map(item => Array.from(item)).filter(args => args[1] === 'custom_calculator_inquiry_click');
  });
  await click.click();
  expect(await events()).toEqual([]);
  await page.evaluate(() => window.localStorage.setItem('costsmart-cookie-consent', 'accepted'));
  await click.click();
  await expect.poll(events).toEqual([
    ['event', 'custom_calculator_inquiry_click', { event_category: 'services', event_label: 'contra_profile' }],
  ]);
});

test('existing Pro restoration remains discoverable and has no ad-removal upsell', async ({ page }) => {
  await page.goto('/pricing');
  await expect(page.getByRole('heading', { name: 'Already a Pro?' })).toBeVisible();
  await expect(page.getByText('No Display Ads', { exact: true })).toBeVisible();
  await expect(page.getByText('Ad-Free Experience', { exact: true })).toHaveCount(0);
});
