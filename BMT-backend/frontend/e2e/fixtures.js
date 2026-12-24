import { test as base, expect } from '@playwright/test';

/** Razorpay Checkout stand-in: "pays" as soon as it opens, like a successful UPI payment. */
const RAZORPAY_STUB = `
  window.Razorpay = class {
    constructor(options) { this.options = options; }
    on() {}
    open() {
      setTimeout(() => this.options.handler({
        razorpay_payment_id: 'pay_e2e',
        razorpay_order_id: this.options.order_id,
        razorpay_signature: 'sig_e2e',
      }), 50);
    }
  };`;

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route('https://checkout.razorpay.com/**', (route) =>
      route.fulfill({ contentType: 'application/javascript', body: RAZORPAY_STUB }),
    );
    await use(page);
  },
});

export { expect };

/** Starts the page signed in as the mock API's test user (an admin). */
export async function signIn(page) {
  await page.addInitScript(() => {
    localStorage.setItem('bmt_access_token', 'a');
    localStorage.setItem('bmt_refresh_token', 'r');
  });
}

/** Starts the page in the given theme ('light' | 'dark'). */
export async function useTheme(page, theme) {
  await page.addInitScript((value) => localStorage.setItem('bmt_theme', value), theme);
}

/** A date a few days ahead, as the app's URLs use it. */
export function isoDaysAhead(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
