import { useState } from 'react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Alert, Button, Dialog } from '@/components/ui';
import { formatMoney, plural } from '@/lib/format';
import { useCancelBooking } from '../hooks';

/**
 * "Cancel booking" with a confirmation that says exactly what happens to the money.
 * booking-service refunds the full amount for paid bookings; unpaid ones just release the seats.
 */
export function CancelBooking({ booking }) {
  const [open, setOpen] = useState(false);
  const cancel = useCancelBooking();
  const paid = booking.status !== 'PAYMENT_PENDING';

  const confirm = () =>
    cancel.mutate(booking.id, {
      onSuccess: () => {
        setOpen(false);
        toast.success('Booking cancelled', {
          description: paid ? `${formatMoney(booking.totalAmount)} is on its way back to you.` : 'The held seats have been released.',
        });
      },
    });

  return (
    <>
      <Button variant="ghost" className="text-rose-700 hover:bg-rose-50 hover:text-rose-700" onClick={() => setOpen(true)}>
        Cancel booking
      </Button>

      <Dialog
        open={open}
        onClose={() => !cancel.isPending && setOpen(false)}
        title="Cancel this booking?"
        description={`${booking.trainName} on ${format(new Date(booking.departureDate), 'EEE, d MMM')} · ${plural(booking.passengers.length, 'passenger')}. This can't be undone.`}
      >
        {paid ? (
          <div className="rounded-xl bg-surface-subtle p-4 text-sm">
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Amount paid</dt>
                <dd className="tabular">{formatMoney(booking.totalAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Cancellation charge</dt>
                <dd className="tabular">{formatMoney(0)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 font-semibold">
                <dt>You get back</dt>
                <dd className="tabular text-emerald-700">{formatMoney(booking.totalAmount)}</dd>
              </div>
            </dl>
            <p className="pt-3 text-xs text-ink-muted">Refunded to your original payment method in 5–7 working days.</p>
          </div>
        ) : (
          <p className="rounded-xl bg-surface-subtle p-4 text-sm text-ink-soft">You haven&apos;t paid yet, so there&apos;s nothing to refund. Your held seats will be released.</p>
        )}

        {cancel.isError && (
          <Alert tone="error" className="mt-4">
            {cancel.error.message}
          </Alert>
        )}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setOpen(false)} disabled={cancel.isPending}>
            Keep booking
          </Button>
          <Button variant="danger" onClick={confirm} loading={cancel.isPending}>
            Yes, cancel
          </Button>
        </div>
      </Dialog>
    </>
  );
}
