/** What each booking-service status means to a traveller. */
export const BOOKING_STATUS = {
  PENDING: { label: 'Processing', tone: 'neutral', terminal: false },
  SEATS_HELD: { label: 'Seats held', tone: 'brand', terminal: false },
  PAYMENT_PENDING: { label: 'Awaiting payment', tone: 'warning', terminal: false },
  CONFIRMING: { label: 'Confirming', tone: 'brand', terminal: false },
  CONFIRMED: { label: 'Confirmed', tone: 'success', terminal: true },
  WAITLISTED: { label: 'Waitlisted', tone: 'warning', terminal: true },
  CANCELLING: { label: 'Cancelling', tone: 'neutral', terminal: false },
  CANCELLED: { label: 'Cancelled', tone: 'neutral', terminal: true },
  FAILED: { label: 'Failed', tone: 'danger', terminal: true },
  EXPIRED: { label: 'Expired', tone: 'neutral', terminal: true },
};

export const statusInfo = (status) => BOOKING_STATUS[status] ?? { label: status, tone: 'neutral', terminal: true };

export const MAX_PASSENGERS = 6;
