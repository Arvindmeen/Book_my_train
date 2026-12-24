import { expect, isoDaysAhead, signIn, test } from './fixtures';

const date = isoDaysAhead(3);

test.beforeEach(async ({ page }) => signIn(page));

test('search, pick a class, add passengers, pay and get a confirmed ticket', async ({ page }) => {
  await page.goto(`/search?from=NDLS&to=BCT&date=${date}`);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Mumbai');

  // The first train with confirmed 3A seats (class buttons read "3A ₹2,015 48 available AC 3 Tier").
  await page.getByRole('button', { name: /^3A ₹[\d,]+ \d+ available/ }).first().click();

  await expect(page).toHaveURL(/\/book\/.+class=3A/);
  await page.getByLabel('Full name (as on ID)').fill('Asha Verma');
  await page.getByLabel('Age').fill('34');
  await page.getByRole('radiogroup', { name: 'Gender' }).getByRole('radio', { name: 'Female' }).click();

  await page.getByRole('button', { name: /^Pay ₹/ }).click();

  await expect(page).toHaveURL(/\/trips\/.+/, { timeout: 15_000 });
  await expect(page.getByRole('heading', { name: 'Your ticket is confirmed' })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Asha Verma')).toBeVisible();
});

test('explains every invalid passenger field and focuses the first one', async ({ page }) => {
  await page.goto(`/book/t1-${date}?class=3A&from=NDLS&to=BCT&date=${date}`);
  await page.getByLabel('Full name (as on ID)').fill('R2D2');
  await page.getByLabel('Age').fill('200');
  await page.getByRole('button', { name: /^Pay ₹/ }).click();

  await expect(page.getByText('Use letters only')).toBeVisible();
  await expect(page.getByText('Enter a valid age')).toBeVisible();
  await expect(page.getByText('Choose one')).toBeVisible();
  await expect(page.getByLabel('Full name (as on ID)')).toBeFocused();
  await expect(page).toHaveURL(/\/book\//);
});

test('signed-out travellers are sent to sign in and brought back', async ({ browser }) => {
  const page = await browser.newPage();
  const bookUrl = `/book/t1-${date}?class=3A&from=NDLS&to=BCT&date=${date}`;
  await page.goto(bookUrl);
  await expect(page).toHaveURL(/\/signin/);

  await page.getByLabel('E-mail').fill('asha@example.com');
  await page.getByRole('textbox', { name: 'Password' }).fill('Secret123');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  await expect(page).toHaveURL(/\/book\/t1-/);
  await page.close();
});
