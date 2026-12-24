import { api } from '@/lib/http';

/** admin-service (stations, trains, routes, schedules) and admin views of other services. All admin-only. */
export const adminApi = {
  stations: ({ search, page = 1, limit = 50 } = {}, { signal } = {}) =>
    api.get('/admins/stations/station', { params: { search: search || undefined, page, limit }, signal }),
  createStation: ({ name, code, city, state }) => api.post('/admins/stations/station', { name, code, city, state }).then((r) => r.data),

  trains: ({ search } = {}, { signal } = {}) =>
    api.get('/admins/trains/train', { params: { search: search || undefined }, signal }).then((r) => r.data),
  train: (trainId, { signal } = {}) => api.get(`/admins/trains/train/${trainId}`, { signal }).then((r) => r.data),
  createTrain: (train) => api.post('/admins/trains/train', train).then((r) => r.data),
  /** Also auto-creates schedules for the next 30 days on the train's running days. */
  createRoute: ({ trainId, stations }) => api.post('/admins/trains/route', { trainId, stations }).then((r) => r.data),

  schedules: ({ date, trainId, status } = {}, { signal } = {}) =>
    api.get('/admins/schedules/schedule', { params: { date, trainId, status }, signal }).then((r) => r.data),
  createSchedule: ({ trainId, departureDate }) => api.post('/admins/schedules/schedule', { trainId, departureDate }).then((r) => r.data),
  /** Cancels the run; booking-service cancels and refunds every booking on it (Kafka SCHEDULE_CANCELLED). */
  cancelSchedule: (scheduleId) => api.put(`/admins/schedules/schedule/${scheduleId}`).then((r) => r.data),

  bookings: ({ page = 1, limit = 20, status, search } = {}, { signal } = {}) =>
    api
      .get('/bookings/bookings', { params: { all: true, page, limit, status: status || undefined, search: search || undefined }, signal })
      .then((r) => r.data),

  health: ({ signal } = {}) => api.get('/admin/system-health', { signal }),
};
