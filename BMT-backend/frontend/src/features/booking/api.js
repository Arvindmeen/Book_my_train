import { api } from '@/lib/http';

/** booking-service and inventory-service, through the gateway. */
export const bookingApi = {
  /** Seats of one class, with `segmentStatus` for the traveller's from→to stretch. Requires sign-in. */
  seats: (scheduleId, { travelClass, fromSeq, toSeq }, { signal } = {}) =>
    api
      .get(`/inventory/schedules/${scheduleId}/seats`, { params: { travelClass, fromSeq, toSeq }, signal })
      .then((res) => res.data),

  /** Creates the booking, holds the seats and opens a payment order (saga steps 1–2). */
  create: (payload) => api.post('/bookings/bookings', payload).then((res) => res.data),

  verifyPayment: (bookingId, { razorpayPaymentId, razorpaySignature }) =>
    api.post(`/bookings/bookings/${bookingId}/verify-payment`, { razorpayPaymentId, razorpaySignature }).then((res) => res.data),

  get: (bookingId, { signal } = {}) => api.get(`/bookings/bookings/${bookingId}`, { signal }).then((res) => res.data),

  /** The signed-in traveller's bookings, newest first: { bookings, pagination }. */
  list: ({ page = 1, limit = 20 } = {}, { signal } = {}) =>
    api.get('/bookings/bookings', { params: { page, limit }, signal }).then((res) => res.data),

  /** Cancels and refunds the full amount to the original payment method. */
  cancel: (bookingId) => api.post(`/bookings/bookings/${bookingId}/cancel`).then((res) => res.data),

  /** Public: anyone with the PNR can check its status. */
  pnr: (pnr, { signal } = {}) => api.get(`/bookings/pnr/${pnr}`, { signal }).then((res) => res.data),
};
