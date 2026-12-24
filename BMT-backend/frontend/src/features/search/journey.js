/**
 * Pure helpers that turn a search-service train document into what travellers care about:
 * times, duration, stops, and how many days later they arrive.
 *
 * Route times are "HH:MM" without a date, so day changes are inferred: whenever a time
 * is earlier than the previous one along the route, the train has crossed midnight.
 */

const toMinutes = (hhmm) => {
  if (!hhmm || !/^\d{1,2}:\d{2}/.test(hhmm)) return null;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Absolute minutes since origin-day midnight for each stop's arrival and departure. */
function timeline(route) {
  const stops = [...route].sort((a, b) => a.sequenceNumber - b.sequenceNumber);
  let dayOffset = 0;
  let last = null;
  const advance = (minutes) => {
    if (minutes == null) return null;
    if (last != null && minutes < last) dayOffset += 1;
    last = minutes;
    return dayOffset * 1440 + minutes;
  };
  return stops.map((stop) => {
    const arrival = advance(toMinutes(stop.arrivalTime));
    const departure = advance(toMinutes(stop.departureTime));
    return { ...stop, arrivalAt: arrival, departureAt: departure };
  });
}

export const CLASS_INFO = {
  '1A': { label: 'AC First Class', short: '1A' },
  '2A': { label: 'AC 2 Tier', short: '2A' },
  '3A': { label: 'AC 3 Tier', short: '3A' },
  SL: { label: 'Sleeper', short: 'SL' },
  '2S': { label: 'Second Sitting', short: '2S' },
  EC: { label: 'Executive Chair Car', short: 'EC' },
  CC: { label: 'AC Chair Car', short: 'CC' },
};
export const CLASS_ORDER = ['1A', 'EC', '2A', '3A', 'CC', 'SL', '2S'];

export const TRAIN_TYPE_LABELS = {
  VANDE_BHARAT: 'Vande Bharat',
  RAJDHANI: 'Rajdhani',
  SHATABDI: 'Shatabdi',
  DURONTO: 'Duronto',
  SUPERFAST: 'Superfast',
  EXPRESS: 'Express',
};
export const trainTypeLabel = (type) =>
  TRAIN_TYPE_LABELS[type] ?? (type ? type.charAt(0) + type.slice(1).toLowerCase().replace(/_/g, ' ') : 'Express');

export const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']; // Sunday first, matches Date.getDay()

/** Everything the results screen needs about one train, computed once. */
export function describeJourney(train) {
  const stops = timeline(train.route ?? []);
  const fromIndex = stops.findIndex((s) => s.sequenceNumber === train.from.sequenceNumber);
  const toIndex = stops.findIndex((s) => s.sequenceNumber === train.to.sequenceNumber);
  const board = stops[fromIndex];
  const alight = stops[toIndex];

  const departAt = board?.departureAt ?? toMinutes(train.from.departure);
  const arriveAt = alight?.arrivalAt ?? toMinutes(train.to.arrival);
  const duration = departAt != null && arriveAt != null ? arriveAt - departAt : null;
  const departDay = departAt != null ? Math.floor(departAt / 1440) : 0;
  const arriveDay = arriveAt != null ? Math.floor(arriveAt / 1440) : 0;

  const distance =
    board?.distanceFromOrigin != null && alight?.distanceFromOrigin != null
      ? Math.round(alight.distanceFromOrigin - board.distanceFromOrigin)
      : null;

  return {
    departure: train.from.departure,
    arrival: train.to.arrival,
    departMinuteOfDay: departAt != null ? departAt % 1440 : null,
    duration,
    // Days after the train leaves its origin that it reaches the boarding station.
    boardDayShift: departDay,
    // Days after the boarding day that the train arrives (0 = same day).
    arrivalDayShift: arriveDay - departDay,
    stopsBetween: fromIndex >= 0 && toIndex >= 0 ? Math.max(0, toIndex - fromIndex - 1) : null,
    distance,
    // The journey slice of the route, for the expandable timeline.
    segment: fromIndex >= 0 && toIndex >= 0 ? stops.slice(fromIndex, toIndex + 1) : [],
  };
}

export const DEPARTURE_WINDOWS = [
  { id: 'early', label: 'Before 6 AM', from: 0, to: 360 },
  { id: 'morning', label: '6 AM – 12 PM', from: 360, to: 720 },
  { id: 'afternoon', label: '12 – 6 PM', from: 720, to: 1080 },
  { id: 'evening', label: 'After 6 PM', from: 1080, to: 1440 },
];

export const SORTS = [
  { id: 'departure', label: 'Departure', compare: (a, b) => a.journey.departMinuteOfDay - b.journey.departMinuteOfDay },
  { id: 'duration', label: 'Fastest', compare: (a, b) => (a.journey.duration ?? 1e9) - (b.journey.duration ?? 1e9) },
  {
    id: 'arrival',
    label: 'Arrival',
    compare: (a, b) =>
      a.journey.departMinuteOfDay + a.journey.duration - (b.journey.departMinuteOfDay + b.journey.duration),
  },
];

/** "12:30" → "12:30" (24h is the Indian Railways convention; kept as-is). */
export const formatTime = (hhmm) => (hhmm ? hhmm.slice(0, 5) : '--:--');
