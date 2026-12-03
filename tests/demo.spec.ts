import { expect, test } from '@playwright/test';
test('payment inspection, progressive findings, replay, and discovery focus', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await expect(page).toHaveTitle('American Express Demo');
  await expect(page.getByRole('button', { name: 'Previous step' })).toBeDisabled();
  const sources = page.getByRole('region', { name: 'Sources', exact: true });
  await sources.getByRole('button', { name: /Invoice/ }).click();
  await expect(page.getByRole('article').filter({ hasText: 'EV-PAY-101-INVOICE' })).toBeVisible();
  await expect(page.getByText('Step 1 of 6', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Next step' }).click();
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.getByRole('heading', { name: 'Amount differs' })).toBeVisible();
  await expect(page.getByText(/exceeds payment by USD 500.00/)).toBeVisible();
  await page.getByRole('button', { name: 'Previous step' }).click();
  await expect(page.getByRole('heading', { name: 'Amount differs' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await page.clock.fastForward(1800);
  await expect(page.getByText('Step 3 of 6', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.clock.fastForward(4000);
  await expect(page.getByText('Step 3 of 6', { exact: true })).toBeVisible();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.getByRole('button', { name: 'Next step' })).toBeDisabled();
  await expect(page.getByText('Ready to discuss', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByText('Step 1 of 6', { exact: true })).toBeVisible();
  const cta = page.getByRole('button', { name: 'Let’s discuss' });
  await cta.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByText('Who owns this review?')).toBeVisible();
  await page.clock.fastForward(5000);
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Close dialog' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(cta).toBeFocused();
  await expect(page.getByText('Step 1 of 6', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
});
test('all cases, missing records, tab keyboard, timer cancellation, and context', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  for (const id of ['PAY-101', 'PAY-102', 'PAY-103']) { await page.getByLabel('SELECT CASE').selectOption(id); await expect(page.locator('.panel-meta').filter({ hasText: id })).toBeVisible(); }
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await page.getByRole('tab', { name: /Merchant packets/ }).click();
  await page.clock.fastForward(5000);
  await expect(page.getByText('Step 1 of 6', { exact: true })).toBeVisible();
  for (const id of ['MRC-201', 'MRC-202', 'MRC-203']) await page.getByLabel('SELECT CASE').selectOption(id);
  await page.getByRole('tab', { name: /Merchant packets/ }).press('ArrowRight');
  await expect(page.getByRole('tab', { name: /Purchase evidence/ })).toBeFocused();
  for (const id of ['PUR-301', 'PUR-302', 'PUR-303']) await page.getByLabel('SELECT CASE').selectOption(id);
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.getByRole('heading', { name: 'Receipt comparison: Unknown' })).toBeVisible();
  await expect(page.getByText('EV-PUR-303-RECEIPT')).toHaveCount(0);
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.getByText('Step 1 of 6', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Context & sources' }).click();
  await expect(page.getByText(/author-selected placeholder/)).toBeVisible();
  await page.keyboard.press('Escape');
});
for (const size of [{ width: 1366, height: 768 }, { width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`layout ${size.width}x${size.height}, local assets, reduced motion`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const external: string[] = [];
    page.on('request', req => { if (!req.url().startsWith('http://127.0.0.1:4173')) external.push(req.url()); });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (size.width > 800) {
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
      await expect(page.locator('.human-boundary')).toBeInViewport();
    }
    await page.screenshot({ path: `test-results/demo-${size.width}.png`, fullPage: true });
    expect(external).toEqual([]);
  });
}
test('visibility loss pauses playback and cancels pending advancement', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.clock.fastForward(6000);
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  await expect(page.getByText('Step 1 of 6', { exact: true })).toBeVisible();
});
test('playback stops at the end; case switches cancel the next tick', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  for (let step = 2; step <= 6; step++) {
    await page.clock.fastForward(1800);
    await expect(page.getByText(`Step ${step} of 6`, { exact: true })).toBeVisible();
  }
  await expect(page.getByText('Step 6 of 6', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await page.getByLabel('SELECT CASE').selectOption('PAY-102');
  await page.clock.fastForward(5000);
  await expect(page.getByText('Step 1 of 6', { exact: true })).toBeVisible();
});
test('every local finding link selects its actual record without changing the stage', async ({ page }) => {
  await page.goto('/');
  for (const [tab, ids] of [
    ['Payment exceptions', ['PAY-101', 'PAY-102', 'PAY-103']],
    ['Merchant packets', ['MRC-201', 'MRC-202', 'MRC-203']],
    ['Purchase evidence', ['PUR-301', 'PUR-302', 'PUR-303']],
  ] as const) {
    await page.getByRole('tab', { name: new RegExp(tab) }).click();
    for (const id of ids) {
      await page.getByLabel('SELECT CASE').selectOption(id);
      for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Next step' }).click();
      const links = page.locator('.finding-links button');
      for (const link of await links.all()) {
        const label = await link.innerText();
        await link.click();
        await expect(page.locator('.document h3')).toHaveText(label.trim());
        await expect(page.getByText('Step 6 of 6', { exact: true })).toBeVisible();
      }
    }
  }
});
test('rendered primary, body, muted, and status text meet AA contrast', async ({ page }) => {
  await page.goto('/');
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Next step' }).click();
  const ratios = await page.evaluate(() => {
    function luminance(color: string) {
      const values = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(v => { const n = v / 255; return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4; });
      return values.reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
    }
    return [['.discovery-button', '.discovery-button'], ['.document-fields dd', '.document'], ['.check-detail p', '.findings-panel'], ['.missing-item strong', '.missing-item']].map(([text, background]) => {
      const fg = luminance(getComputedStyle(document.querySelector(text)!).color);
      const bgElement = document.querySelector(background)!;
      const bgStyle = getComputedStyle(bgElement).backgroundColor;
      const bg = luminance(bgStyle === 'rgba(0, 0, 0, 0)' ? getComputedStyle(document.querySelector('.demo-frame')!).backgroundColor : bgStyle);
      return { text, ratio: (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05) };
    });
  });
  for (const { text, ratio } of ratios) expect(ratio, text).toBeGreaterThanOrEqual(4.5);
});
