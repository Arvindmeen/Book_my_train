import AxeBuilder from '@axe-core/playwright';
import { expect, isoDaysAhead, signIn, test, useTheme } from './fixtures';

const date = isoDaysAhead(3);
const PUBLIC = ['/', '/pnr?pnr=4102938475', `/search?from=NDLS&to=BCT&date=${date}`, '/signin', '/signup', '/forgot-password', '/no-such-page'];
const SIGNED_IN = ['/trips', '/trips/bk_up1', '/account', `/book/t1-${date}?class=3A&from=NDLS&to=BCT&date=${date}`, '/admin', '/admin/trains/new'];

/** Waits for data and lazy chunks, then scans the settled page against WCAG 2.2 AA. */
async function expectNoViolations(page, path) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  await expect(page.locator('main [aria-busy="true"], main .animate-pulse')).toHaveCount(0);
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`), path).toEqual([]);
}

for (const theme of ['light', 'dark']) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => useTheme(page, theme));

    for (const path of PUBLIC) {
      test(`no accessibility violations on ${path}`, async ({ page }) => expectNoViolations(page, path));
    }

    test.describe('signed in', () => {
      test.beforeEach(async ({ page }) => signIn(page));
      for (const path of SIGNED_IN) {
        test(`no accessibility violations on ${path}`, async ({ page }) => expectNoViolations(page, path));
      }
    });
  });
}

test('pages never scroll sideways', async ({ page }) => {
  await signIn(page);
  for (const path of [...PUBLIC, ...SIGNED_IN]) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});
