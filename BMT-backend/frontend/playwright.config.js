import { defineConfig, devices } from '@playwright/test';

// The app and its mock API run on their own ports, so a dev server on 3000/4000 can stay up.
const WEB_PORT = 3100;
const API_PORT = 4100;

export default defineConfig({
  testDir: './e2e',
  // One worker: specs share one in-memory mock API (bookings, cancellations).
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    // Locally, PW_CHANNEL=msedge or chrome reuses an installed browser; CI uses Playwright's Chromium.
    channel: process.env.PW_CHANNEL || undefined,
    // Settled UI only: no mid-animation frames in screenshots or contrast checks.
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    // Phones: read-only checks; flows that change data run once, on desktop.
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /(a11y|pnr|navigation)\.spec\.js/ },
  ],
  webServer: [
    {
      command: 'node e2e/mock-api.cjs',
      port: API_PORT,
      env: { MOCK_API_PORT: String(API_PORT), MOCK_LATENCY: '0.2' },
    },
    {
      command: `npx vite --port ${WEB_PORT} --strictPort`,
      port: WEB_PORT,
      env: { API_PROXY_TARGET: `http://localhost:${API_PORT}` },
    },
  ],
});
