import { format, parseISO } from 'date-fns';

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export const formatMoney = (amount) => (amount == null ? '—' : inr.format(amount));

/** 'YYYY-MM-DD' for API params and URLs (local date, not UTC). */
export const toISODate = (date) => format(date, 'yyyy-MM-dd');

export const fromISODate = (value) => parseISO(value);

/** "2h 05m" */
export function formatDuration(minutes) {
  if (minutes == null || Number.isNaN(minutes)) return '—';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
}

/** Pluralise: plural(3, 'stop') → "3 stops" */
export const plural = (count, word, pluralWord = `${word}s`) => `${count} ${count === 1 ? word : pluralWord}`;
