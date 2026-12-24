import { expect, signIn, test } from './fixtures';

test.beforeEach(async ({ page }) => signIn(page));

test('every admin section opens from the console menu', async ({ page }) => {
  await page.goto('/admin');
  await expect(page.getByRole('heading', { name: 'Overview', level: 1 })).toBeVisible();

  const nav = page.getByRole('navigation', { name: /admin/i });
  for (const [link, heading] of [
    ['Bookings', 'Bookings'],
    ['Schedules', 'Schedules'],
    ['Trains', 'Trains'],
    ['Stations', 'Stations'],
    ['System health', 'System health'],
  ]) {
    await nav.getByRole('link', { name: link }).click();
    await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisible();
  }
});

test('finds a booking by PNR', async ({ page }) => {
  await page.goto('/admin/bookings');
  await page.getByRole('searchbox').fill('4102938475');
  await expect(page.getByText('Howrah Rajdhani').first()).toBeVisible();
});
