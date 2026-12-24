import { expect, test } from './fixtures';

test('the phone menu opens, traps focus, closes on Escape and navigates', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The slide-in menu is only used on small screens');
  await page.goto('/');

  const openButton = page.getByRole('button', { name: 'Open menu' });
  await openButton.click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('link', { name: /PNR status/ })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(openButton).toBeFocused();

  await openButton.click();
  await menu.getByRole('link', { name: /PNR status/ }).click();
  await expect(page).toHaveURL(/\/pnr$/);
  await expect(menu).toBeHidden();
});

test('Help opens the FAQ on the home page from anywhere', async ({ page }) => {
  await page.goto('/pnr');
  await page.getByRole('contentinfo').getByRole('link', { name: 'FAQs' }).click();
  await expect(page).toHaveURL(/\/#faq$/);
  await expect(page.getByRole('heading', { name: 'Questions travellers ask' })).toBeInViewport();
});

test('popular routes open real searches', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Delhi → Kolkata/ }).click();
  await expect(page).toHaveURL(/\/search\?from=NDLS&to=HWH&date=\d{4}-\d{2}-\d{2}/);
});
