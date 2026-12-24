import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { m } from 'framer-motion';
import { addDays, format } from 'date-fns';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, Copy, CreditCard, Hourglass, Loader2, Printer, Search, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, Badge, Button, Card, Skeleton } from '@/components/ui';
import { CancelBooking } from './components/CancelBooking';
import { CLASS_INFO, formatTime } from '@/features/search/journey';
import { formatDuration, formatMoney, plural } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { useBooking } from './hooks';
import { pendingOrders } from './razorpay';
import { statusInfo } from './status';
import { canCancel, routeOf } from './tripView';
import { usePayment } from './usePayment';
import { Steps } from './components/Steps';

/** Seconds left until `iso`, ticking every second; null when there is no deadline. */
function useCountdown(iso) {
  const target = iso ? new Date(iso).getTime() : null;
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!target) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [target]);
  return target ? Math.max(0, Math.round((target - now) / 1000)) : null;
}

const HERO = {
  CONFIRMED: { icon: CheckCircle2, tint: 'bg-emerald-50 text-emerald-600', title: 'Your ticket is confirmed', body: 'Have a great trip! Your e-ticket is on its way to your inbox.' },
  WAITLISTED: { icon: Clock3, tint: 'bg-amber-50 text-amber-600', title: "You're on the waitlist", body: "We'll confirm your seats automatically as soon as they free up, and email you. If they don't, you get a full refund." },
  PAYMENT_PENDING: { icon: CreditCard, tint: 'bg-brand-50 text-brand-700', title: 'Complete your payment', body: 'Your seats are held for you. Pay before the timer runs out to confirm them.' },
  FAILED: { icon: XCircle, tint: 'bg-rose-50 text-rose-700', title: "This booking didn't go through", body: 'No money was taken. If you were charged, it will be refunded automatically in 5–7 working days.' },
  EXPIRED: { icon: Hourglass, tint: 'bg-surface-muted text-ink-muted', title: 'The seat hold expired', body: 'Payment was not completed in time, so the seats were released. Search again to book.' },
  CANCELLED: { icon: XCircle, tint: 'bg-surface-muted text-ink-muted', title: 'This booking is cancelled', body: 'Any refund due goes back to your original payment method.' },
};
const WORKING = { icon: Loader2, tint: 'bg-brand-50 text-brand-700', title: 'Confirming your booking…', body: 'Payment received. This usually takes a few seconds — no need to refresh.', spin: true };

function PnrBadge({ pnr }) {
  const copy = async () => {
    await navigator.clipboard?.writeText(pnr);
    toast.success('PNR copied');
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="group inline-flex items-center gap-2 rounded-xl border border-line bg-surface-subtle px-3.5 py-2 transition-colors hover:border-line-strong"
    >
      <span className="text-xs font-medium uppercase tracking-wide text-ink-muted">PNR</span>
      <span className="font-mono text-base font-semibold tracking-wider tabular">{pnr}</span>
      <Copy className="size-3.5 text-ink-faint transition-colors group-hover:text-ink" aria-hidden />
      <span className="sr-only">Copy</span>
    </button>
  );
}

function JourneyBlock({ booking, trip }) {
  const travelDate = new Date(booking.departureDate);
  const boardDate = addDays(travelDate, trip?.boardDayShift ?? 0);
  const arriveDate = addDays(boardDate, trip?.arrivalDayShift ?? 0);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">
          {booking.trainName} <span className="font-medium text-ink-muted">#{booking.trainNumber}</span>
        </p>
        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
          {booking.travelClass} · {CLASS_INFO[booking.travelClass]?.label}
        </span>
      </div>
      {trip?.from && trip?.to && trip.departure ? (
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="min-w-0">
            <p className="text-xl font-semibold tabular">{formatTime(trip.departure)}</p>
            <p className="truncate text-sm text-ink-soft">
              <span className="font-semibold">{trip.from.code}</span> · {trip.from.name}
            </p>
            <p className="text-xs text-ink-muted">{format(boardDate, 'EEE, d MMM yyyy')}</p>
          </div>
          <div className="flex flex-col items-center text-xs text-ink-muted">
            <span>{formatDuration(trip.duration)}</span>
            <ArrowRight className="my-0.5 size-4 text-ink-faint" aria-hidden />
          </div>
          <div className="min-w-0 text-right">
            <p className="text-xl font-semibold tabular">{formatTime(trip.arrival)}</p>
            <p className="truncate text-sm text-ink-soft">
              <span className="font-semibold">{trip.to.code}</span> · {trip.to.name}
            </p>
            <p className="text-xs text-ink-muted">{format(arriveDate, 'EEE, d MMM yyyy')}</p>
          </div>
        </div>
      ) : (
        <div>
          {trip?.from && trip?.to && (
            <p className="flex flex-wrap items-center gap-x-2 text-lg font-semibold">
              <span>{trip.from.name}</span>
              <span className="text-sm font-medium text-ink-muted">{trip.from.code}</span>
              <ArrowRight className="size-4 text-ink-faint" aria-hidden />
              <span className="sr-only">to</span>
              <span>{trip.to.name}</span>
              <span className="text-sm font-medium text-ink-muted">{trip.to.code}</span>
            </p>
          )}
          <p className="mt-0.5 text-sm text-ink-soft">Journey on {format(travelDate, 'EEEE, d MMMM yyyy')}</p>
        </div>
      )}
    </div>
  );
}

function PassengerList({ passengers }) {
  return (
    <ul className="divide-y divide-line">
      {passengers.map((p, i) => {
        const confirmed = p.status === 'CNF';
        return (
          <li key={p.id ?? i} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="truncate font-medium">{p.name}</p>
              <p className="text-xs text-ink-muted">
                {p.age} yrs · {p.gender?.charAt(0)}
                {p.gender?.slice(1).toLowerCase()}
              </p>
            </div>
            <div className="text-right">
              {confirmed ? (
                <>
                  <p className="font-semibold tabular">
                    {p.coach} · {p.seat?.split(' ')[0]}
                  </p>
                  <p className="text-xs capitalize text-ink-muted">{p.berth?.replace('_', ' ').toLowerCase()}</p>
                </>
              ) : (
                <Badge tone="warning">{p.status}</Badge>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function TicketSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="mx-auto size-16 rounded-full" />
      <Skeleton className="mx-auto h-6 w-64" />
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}

export default function TicketPage() {
  const { bookingId } = useParams();
  const location = useLocation();
  const { data: booking, isLoading, isError, error, refetch } = useBooking(bookingId);
  const inBookingFlow = location.state && 'justPaid' in location.state;
  const secondsLeft = useCountdown(booking?.status === 'PAYMENT_PENDING' ? booking.lockExpiresAt : null);
  const { pay, stage } = usePayment();
  useDocumentTitle(booking ? `${booking.trainName} · ${statusInfo(booking.status).label}` : 'Your ticket');

  if (isLoading) return <Shell showSteps={inBookingFlow}><TicketSkeleton /></Shell>;
  if (isError) {
    return (
      <Shell showSteps={false}>
        <Alert
          tone="error"
          title={error.status === 404 ? "We couldn't find this booking" : "We couldn't load your ticket"}
          action={error.status !== 404 && <Button size="sm" variant="secondary" onClick={() => refetch()}>Retry</Button>}
        >
          {error.status === 404 ? 'It may belong to another account.' : error.message}
        </Alert>
      </Shell>
    );
  }

  const { status } = booking;
  const trip = { ...routeOf(booking), ...(location.state?.trip ?? {}) };
  const order = pendingOrders.get(bookingId);
  const holdExpired = status === 'PAYMENT_PENDING' && secondsLeft === 0;
  const canPay = status === 'PAYMENT_PENDING' && order && !holdExpired;
  const hero = holdExpired ? HERO.EXPIRED : (HERO[status] ?? WORKING);
  const Icon = hero.icon;
  const done = ['CONFIRMED', 'WAITLISTED'].includes(status);
  const searchAgain = trip.from?.code && trip.to?.code ? `/search?from=${trip.from.code}&to=${trip.to.code}&date=${format(new Date(booking.departureDate), 'yyyy-MM-dd')}` : '/';

  const resume = async () => {
    const paid = await pay({ bookingId, order, description: `${booking.trainName} · PNR ${booking.pnr}` });
    if (paid) refetch();
  };

  return (
    <Shell step={done ? 2 : 1} showSteps={inBookingFlow || !statusInfo(status).terminal}>
      <m.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center" aria-live="polite">
        <m.span
          key={status}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className={cn('mx-auto grid size-16 place-items-center rounded-full', hero.tint)}
        >
          <Icon className={cn('size-8', hero.spin && 'animate-spin')} aria-hidden />
        </m.span>
        <h1 className="mt-4 text-2xl font-semibold text-balance">{hero.title}</h1>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted text-balance">{hero.body}</p>

        {canPay && secondsLeft != null && (
          <p className="mt-3 text-sm font-medium text-ink-soft">
            Seats held for{' '}
            <span className={cn('tabular', secondsLeft < 60 && 'text-rose-700')}>
              {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
            </span>
          </p>
        )}
        {status === 'PAYMENT_PENDING' && !order && !holdExpired && (
          <p className="mx-auto mt-3 max-w-md text-sm text-ink-muted">
            Already paid? It can take a minute to reflect here.
          </p>
        )}
      </m.div>

      <Card className="mt-8 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-subtle/60 px-5 py-4">
          <PnrBadge pnr={booking.pnr} />
          <Badge tone={statusInfo(holdExpired ? 'EXPIRED' : status).tone}>{statusInfo(holdExpired ? 'EXPIRED' : status).label}</Badge>
        </div>
        <div className="space-y-6 p-5">
          <JourneyBlock booking={booking} trip={trip} />
          <div>
            <h2 className="mb-3 text-sm font-semibold text-ink-muted">{plural(booking.passengers.length, 'Passenger')}</h2>
            <PassengerList passengers={booking.passengers} />
          </div>
          <div className="flex items-baseline justify-between border-t border-dashed border-line-strong pt-4">
            <span className="text-sm text-ink-muted">{done ? 'Total paid' : 'Total'}</span>
            <span className="text-xl font-semibold tabular">{formatMoney(booking.totalAmount)}</span>
          </div>
        </div>
      </Card>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center print:hidden">
        {canPay ? (
          <Button size="lg" onClick={resume} loading={stage !== 'idle'}>
            {stage === 'verifying' ? 'Confirming…' : `Pay ${formatMoney(booking.totalAmount)}`}
          </Button>
        ) : ['FAILED', 'EXPIRED', 'CANCELLED'].includes(status) || holdExpired ? (
          <Button size="lg" asChild>
            <Link to={searchAgain}>
              <Search className="size-4" aria-hidden /> Search trains again
            </Link>
          </Button>
        ) : (
          done && (
            <>
              {status === 'CONFIRMED' && (
                <Button size="lg" variant="secondary" onClick={() => window.print()}>
                  <Printer className="size-4" aria-hidden /> Print ticket
                </Button>
              )}
              <Button size="lg" asChild>
                <Link to={inBookingFlow ? '/' : '/trips'}>{inBookingFlow ? 'Book another ticket' : 'All trips'}</Link>
              </Button>
            </>
          )
        )}
      </div>

      {canCancel(booking) && !holdExpired && (
        <div className="mt-8 border-t border-line pt-6 text-center print:hidden">
          <CancelBooking booking={booking} />
        </div>
      )}
    </Shell>
  );
}

function Shell({ step = 1, showSteps = true, children }) {
  return (
    <div className="container max-w-2xl py-8 sm:py-12">
      {showSteps ? (
        <div className="mb-8 flex justify-center print:hidden">
          <Steps current={step} />
        </div>
      ) : (
        <Link to="/trips" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink print:hidden">
          <ArrowLeft className="size-4" aria-hidden /> My trips
        </Link>
      )}
      {children}
    </div>
  );
}
