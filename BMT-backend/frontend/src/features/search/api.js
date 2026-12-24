import { api } from '@/lib/http';

/** search-service (Elasticsearch) and inventory-service, through the gateway. */
export const searchApi = {
  /** → [{ name, code, stationId }] */
  stations: (q, { signal } = {}) =>
    api.get('/search/autocomplete', { params: { q }, signal }).then((res) => res.data ?? []),

  /** → { from, to, date, count, trains, message? } */
  trains: ({ from, to, date }, { signal } = {}) =>
    api.get('/search/trains', { params: { from, to, date }, signal }).then((res) => res.data),

  /** → { status, classes: { [code]: { totalSeats, available, locked, booked, fare } } } */
  availability: (scheduleId, { signal } = {}) =>
    api.get(`/inventory/schedules/${scheduleId}/availability`, { signal }).then((res) => res.data ?? res),
};
