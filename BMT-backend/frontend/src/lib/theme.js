import { useSyncExternalStore } from 'react';

/**
 * Light / dark theme. The preference ('system' | 'light' | 'dark') is stored per device;
 * 'system' follows the OS setting live. index.html applies the same rule before first paint,
 * so the page never flashes the wrong theme. Keep the two in sync (STORAGE_KEY, data-theme).
 */
export const STORAGE_KEY = 'bmt_theme';
export const THEME_PREFERENCES = ['system', 'light', 'dark'];

const THEME_COLOR = { light: '#FFFFFF', dark: '#21161C' };
const media = typeof window !== 'undefined' ? (window.matchMedia?.('(prefers-color-scheme: dark)') ?? null) : null;
const listeners = new Set();

function readPreference() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return THEME_PREFERENCES.includes(value) ? value : 'system';
  } catch {
    return 'system';
  }
}

const resolve = (preference) => (preference === 'system' ? (media?.matches ? 'dark' : 'light') : preference);

let state = { preference: readPreference(), theme: resolve(readPreference()) };

function apply() {
  const root = document.documentElement;
  if (root.dataset.theme === state.theme) return;
  // Switch every colour at once: without this, elements with colour transitions fade
  // on their own while the rest of the page flips, and the switch looks uneven.
  const pause = document.createElement('style');
  pause.textContent = '*,*::before,*::after{transition:none!important}';
  document.head.appendChild(pause);
  root.dataset.theme = state.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[state.theme]);
  getComputedStyle(root).color; // apply the new colours before transitions come back
  setTimeout(() => pause.remove(), 1); // timers run in background tabs too, unlike animation frames
}

function update(preference) {
  state = { preference, theme: resolve(preference) };
  apply();
  listeners.forEach((listener) => listener());
}

media?.addEventListener('change', () => {
  if (state.preference === 'system') update('system');
});

export function setThemePreference(preference) {
  try {
    if (preference === 'system') localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, preference);
  } catch {
    // Private mode: the choice still applies for this visit.
  }
  update(preference);
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** `{ preference, theme }` — `theme` is what's on screen ('light' | 'dark'). */
export function useTheme() {
  return useSyncExternalStore(subscribe, () => state);
}
