import { format, isToday, isTomorrow } from 'date-fns';

/** Furthest date bookable ahead (Indian Railways' advance reservation period). */
export const MAX_DAYS_AHEAD = 120;

export function relativeDayLabel(date) {
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'EEEE');
}

/** Results URL for a search; station codes and an ISO date keep it short and shareable. */
export function searchUrl({ from, to, date, travelClass }) {
  const params = new URLSearchParams({ from: from.code, to: to.code, date });
  if (travelClass) params.set('class', travelClass);
  return `/search?${params}`;
}
