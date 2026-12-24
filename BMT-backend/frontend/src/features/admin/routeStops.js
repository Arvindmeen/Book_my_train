/** Route stops as edited in the admin console, and their conversion to admin-service's format. */

export const emptyStop = () => ({ stationId: '', arrivalTime: '', departureTime: '', distanceFromOrigin: '' });

/**
 * Checks a route before it is sent. Returns a message per stop index ({ [i]: string }) plus `form`.
 * The backend only checks station IDs and order; times and distances are checked here.
 */
export function validateRoute(stops) {
  const errors = {};
  if (stops.length < 2) errors.form = 'A route needs at least an origin and a destination.';
  const seen = new Set();
  let lastKm = -1;
  stops.forEach((s, i) => {
    const first = i === 0;
    const last = i === stops.length - 1;
    const km = Number(s.distanceFromOrigin || 0);
    if (!s.stationId) errors[i] = 'Choose a station';
    else if (seen.has(s.stationId)) errors[i] = 'This station is already on the route';
    else if (!first && !s.arrivalTime) errors[i] = 'Enter the arrival time';
    else if (!last && !s.departureTime) errors[i] = 'Enter the departure time';
    else if (!first && km <= lastKm) errors[i] = 'Distance must increase along the route';
    seen.add(s.stationId);
    lastKm = km;
  });
  return errors;
}

/** Stops in order → the payload admin-service expects. */
export const toRoutePayload = (stops) =>
  stops.map((s, i) => ({
    stationId: s.stationId,
    sequenceNumber: i + 1,
    arrivalTime: i === 0 ? null : s.arrivalTime,
    departureTime: i === stops.length - 1 ? null : s.departureTime,
    distanceFromOrigin: i === 0 ? 0 : Number(s.distanceFromOrigin),
  }));
