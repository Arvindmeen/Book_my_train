import { CLASS_ORDER } from '@/features/search/journey';

/** "NDLS → BCT" for a booking, or null when stations are unknown. */
export const routeLabel = (booking) => (booking.from?.code && booking.to?.code ? `${booking.from.code} → ${booking.to.code}` : null);

/** "NDLS → BCT · 5 stops" for a train's route, or null when it has none yet. */
export function trainRoute(train) {
  const stops = train.route?.routeStations ?? [];
  if (stops.length < 2) return null;
  return `${stops[0].station.code} → ${stops[stops.length - 1].station.code}`;
}

/** Seats per class, in the usual order: [{ code, seats, fare }]. */
export function classSummary(seats = []) {
  const map = new Map();
  for (const s of seats) {
    const entry = map.get(s.travelClass) ?? { code: s.travelClass, seats: 0, fare: Infinity };
    entry.seats += 1;
    entry.fare = Math.min(entry.fare, s.price);
    map.set(s.travelClass, entry);
  }
  return [...map.values()].sort((a, b) => CLASS_ORDER.indexOf(a.code) - CLASS_ORDER.indexOf(b.code));
}

export const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function runsOnLabel(days = []) {
  if (days.length === 7) return 'Daily';
  return [...days].sort().map((d) => DAY_NAMES[d]).join(', ');
}
