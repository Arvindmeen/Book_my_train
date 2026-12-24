const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;
const scale = (name, steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]) =>
  Object.fromEntries(steps.map((step) => [step, token(`${name}-${step}`)]));
// Dark mode deepens shadows (black at higher strength) so cards still lift off the page.
const shadow = (alpha) => `rgb(var(--shadow-color) / calc(${alpha} * var(--shadow-strength)))`;

/** @type {import('tailwindcss').Config} */
export default {
  // Theme is chosen by data-theme on <html> (set before first paint in index.html).
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    container: {
      center: true,
      padding: '1rem', // per-breakpoint padding would only apply to breakpoints listed in `screens` below
      screens: { '2xl': '1200px' },
    },
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      // Every colour reads a CSS variable (see src/styles/index.css), so one class works in both themes.
      colors: {
        brand: scale('brand', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]),
        rose: scale('rose'),
        emerald: scale('emerald'),
        amber: scale('amber'),
        gold: scale('gold'),
        ink: { DEFAULT: token('ink'), soft: token('ink-soft'), muted: token('ink-muted'), faint: token('ink-faint') },
        surface: { DEFAULT: token('surface'), subtle: token('surface-subtle'), muted: token('surface-muted') },
        line: { DEFAULT: token('line'), strong: token('line-strong') },
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
      },
      boxShadow: {
        xs: `0 1px 2px 0 ${shadow(0.04)}`,
        card: `0 1px 2px 0 ${shadow(0.04)}, 0 4px 16px -4px ${shadow(0.06)}`,
        pop: `0 12px 32px -8px ${shadow(0.18)}, 0 2px 6px -2px ${shadow(0.06)}`,
        focus: '0 0 0 4px rgb(var(--brand-500) / 0.22)',
      },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-6px)' },
          '40%, 80%': { transform: 'translateX(6px)' },
        },
        'dialog-in': {
          from: { opacity: '0', transform: 'translateY(8px) scale(0.98)' },
          to: { opacity: '1', transform: 'none' },
        },
        'sheet-in': { from: { transform: 'translateX(100%)' }, to: { transform: 'none' } },
      },
      animation: {
        shimmer: 'shimmer 1.4s infinite',
        shake: 'shake 0.4s ease-in-out',
        'dialog-in': 'dialog-in 0.18s ease-out',
      },
    },
  },
  plugins: [],
};
