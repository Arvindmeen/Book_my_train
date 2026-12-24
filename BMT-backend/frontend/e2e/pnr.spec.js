import { expect, test } from './fixtures';

test('looks up a PNR without signing in, and never shows names', async ({ page }) => {
  await page.goto('/pnr');
  await page.getByLabel('PNR number').fill('4102938475');
  await page.getByRole('button', { name: 'Check' }).click();

  await expect(page).toHaveURL(/pnr=4102938475/);
  await expect(page.getByText('Howrah Rajdhani')).toBeVisible();
  await expect(page.getByText('Asha Verma')).toHaveCount(0);
});

test('explains a short PNR and an unknown one', async ({ page }) => {
  await page.goto('/pnr');
  await page.getByLabel('PNR number').fill('12345');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.getByText(/A PNR has 10 digits/)).toBeVisible();

  await page.goto('/pnr?pnr=1111111111');
  await expect(page.getByText('No booking with this PNR')).toBeVisible();
});
