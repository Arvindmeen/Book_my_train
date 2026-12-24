/**
 * Picks seats for a group, the way a ticket clerk would:
 *  1. keep everyone in one coach if any coach has room for the whole group,
 *  2. honour each passenger's berth preference where possible,
 *  3. give senior citizens (60+) a lower berth when they have no preference,
 *  4. seat the rest next to each other (by seat number).
 * Passengers who can't get a seat are waitlisted (returned as `null`).
 *
 * Pure function: (seats, passengers) → seat or null per passenger, in passenger order.
 */
export function allocateSeats(seats, passengers) {
  const free = seats.filter(isFree).sort((a, b) => a.seatNumber - b.seatNumber);
  if (!free.length) return passengers.map(() => null);

  const byCoach = groupBy(free, (s) => s.coach ?? '');
  const coaches = [...byCoach.entries()].sort((a, b) => b[1].length - a[1].length);
  const fitting = coaches.find(([, list]) => list.length >= passengers.length);
  // Prefer one coach for the whole group; otherwise use every coach, fullest first.
  const pool = fitting ? [...fitting[1]] : coaches.flatMap(([, list]) => list);

  const result = passengers.map(() => null);
  const take = (predicate) => {
    const index = pool.findIndex(predicate);
    return index === -1 ? null : pool.splice(index, 1)[0];
  };

  // Pass 1: explicit preferences, then seniors → lower berths.
  passengers.forEach((p, i) => {
    const wanted = p.berthPreference && p.berthPreference !== 'NO_PREF' ? p.berthPreference : Number(p.age) >= 60 ? 'LOWER' : null;
    if (wanted) result[i] = take((s) => s.seatType === wanted);
  });

  // Pass 2: everyone else takes the next seat, keeping the group together.
  passengers.forEach((_, i) => {
    if (!result[i]) result[i] = take(() => true);
  });

  return result;
}

export function isFree(seat) {
  return seat.segmentStatus ? seat.segmentStatus === 'AVAILABLE' : seat.status === 'AVAILABLE';
}

function groupBy(list, key) {
  const map = new Map();
  list.forEach((item) => {
    const k = key(item);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(item);
  });
  return map;
}
