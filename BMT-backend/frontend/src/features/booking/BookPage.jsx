import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence } from 'framer-motion';
import { differenceInYears } from 'date-fns';
import { ArrowLeft, Mail, Plus, TrainFront } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, Button, Card, Skeleton } from '@/components/ui';
import { useSession } from '@/features/auth/hooks';
import { useTrainSearch } from '@/features/search/hooks';
import { searchUrl } from '@/features/search/dates';
import { formatMoney, plural } from '@/lib/format';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { allocateSeats } from './allocateSeats';
import { useCreateBooking, useSeats } from './hooks';
import { preloadCheckout } from './razorpay';
import { savedTrips, tripSnapshot } from './tripSnapshot';
import { usePayment } from './usePayment';
import { bookingFormSchema, emptyPassenger } from './schema';
import { MAX_PASSENGERS } from './status';
import { FareSummary } from './components/FareSummary';
import { PassengerFields } from './components/PassengerFields';
import { Steps } from './components/Steps';
import { TripSummary } from './components/TripSummary';
import { prefetchWhenIdle } from '@/lib/prefetch';

/** The signed-in traveller as passenger 1, so solo trips need no typing at all. */
function selfAsPassenger(user) {
  if (!user) return emptyPassenger();
  const age = user.dateOfBirth ? differenceInYears(new Date(), new Date(user.dateOfBirth)) : '';
  const gender = ['MALE', 'FEMALE', 'OTHER'].includes(user.gender?.toUpperCase()) ? user.gender.toUpperCase() : '';
  const berth = user.berthPreference && user.berthPreference !== 'NO_PREF' ? user.berthPreference : 'NO_PREF';
  return {
    name: [user.firstName, user.lastName].filter(Boolean).join(' '),
    age: age > 0 ? age : '',
    gender,
    berthPreference: berth,
  };
}

const newIdempotencyKey = () => crypto.randomUUID();

function PageSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-32 w-full rounded-2xl" />
      <Skeleton className="h-56 w-full rounded-2xl" />
    </div>
  );
}

export default function BookPage() {
  useEffect(() => prefetchWhenIdle(() => import('@/features/booking/TicketPage')), []);
  const { scheduleId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSession();
  const travelClass = params.get('class');
  const from = params.get('from');
  const to = params.get('to');
  const date = params.get('date');
  useDocumentTitle('Passenger details');

  // Re-uses the cached search when arriving from results; re-fetches after a refresh.
  const search = useTrainSearch({ from, to, date });
  const train = search.data?.trains.find((t) => t.schedule?.scheduleId === scheduleId);
  const seats = useSeats(train && scheduleId, {
    travelClass,
    fromSeq: train?.from.sequenceNumber,
    toSeq: train?.to.sequenceNumber,
  });

  const form = useForm({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: { passengers: [selfAsPassenger(user)] },
    mode: 'onTouched',
  });
  const { control, register, handleSubmit, setValue, formState } = form;
  const { fields, append, remove } = useFieldArray({ control, name: 'passengers' });
  const passengers = useWatch({ control, name: 'passengers' });

  useEffect(() => {
    preloadCheckout();
  }, []);

  // Live seat plan: recomputed whenever passengers, ages or berth preferences change.
  const allocation = useMemo(
    () => (seats.data ? allocateSeats(seats.data.seats ?? [], passengers ?? []) : []),
    [seats.data, passengers],
  );

  const fare = useMemo(() => {
    const confirmed = allocation.filter(Boolean);
    const waitlisted = allocation.length - confirmed.length;
    const classFare = Math.min(...(seats.data?.seats ?? []).map((s) => s.price).filter((p) => p > 0));
    const lines = [];
    if (confirmed.length)
      lines.push({ label: plural(confirmed.length, 'confirmed seat'), amount: confirmed.reduce((sum, s) => sum + s.price, 0), count: confirmed.length });
    if (waitlisted)
      lines.push({ label: `${plural(waitlisted, 'waitlisted passenger')}`, amount: waitlisted * (Number.isFinite(classFare) ? classFare : 0), count: waitlisted });
    return { lines, total: lines.reduce((sum, l) => sum + l.amount, 0), estimated: waitlisted > 0 };
  }, [allocation, seats.data]);

  const createBooking = useCreateBooking();
  const { pay, stage: paymentStage } = usePayment();
  // One key per attempt: a double-tap or a retried request can't create two bookings.
  const idempotencyKey = useRef(null);
  const [creating, setCreating] = useState(false);
  const stage = paymentStage !== 'idle' ? paymentStage : creating ? 'creating' : 'idle';

  const createAndPay = async ({ passengers: values }) => {
    // Seated passengers go first: booking-service gives passenger[i] the seat seatIds[i].
    const order = values.map((p, i) => ({ p, seat: allocation[i] }));
    const seated = order.filter((o) => o.seat);
    const waiting = order.filter((o) => !o.seat);

    setCreating(true);
    let booking;
    try {
      booking = await createBooking.mutateAsync({
        scheduleId,
        travelClass,
        seatIds: seated.map((o) => o.seat.seatId),
        passengers: [...seated, ...waiting].map(({ p }) => ({ name: p.name.trim(), age: Number(p.age), gender: p.gender })),
        fromStationId: train.from.stationId,
        toStationId: train.to.stationId,
        fromSeq: train.from.sequenceNumber,
        toSeq: train.to.sequenceNumber,
        tripShield: false,
        idempotencyKey: (idempotencyKey.current ??= newIdempotencyKey()),
      });
    } catch (error) {
      setCreating(false);
      idempotencyKey.current = newIdempotencyKey();
      if (error.status === 409) {
        // Someone took a seat between our plan and the hold: re-plan with fresh seats.
        await seats.refetch();
        toast.error('A seat was just taken by someone else', { description: "We've picked new seats for you. Check and pay again." });
      } else {
        toast.error("We couldn't start your booking", { description: error.message });
      }
      return;
    }

    const ticketUrl = `/trips/${booking.bookingId}`;
    const trip = tripSnapshot(train);
    savedTrips.save(booking.bookingId, trip);
    if (!booking.paymentOrder?.gatewayOrderId) {
      // Booking exists but payment couldn't be opened; the ticket page explains and offers a retry.
      navigate(ticketUrl, { replace: true, state: { trip } });
      return;
    }

    const paid = await pay({
      bookingId: booking.bookingId,
      order: booking.paymentOrder,
      description: `${train.trainName} · ${train.from.code} → ${train.to.code}`,
    });
    navigate(ticketUrl, { replace: true, state: { justPaid: paid, trip } });
  };
  const onPay = (event) => handleSubmit(createAndPay)(event);

  const backToResults = from && to && date ? searchUrl({ from: { code: from }, to: { code: to }, date }) : '/';
  const busy = stage !== 'idle';
  const payLabel =
    stage === 'creating' ? 'Holding seats…' : stage === 'paying' ? 'Waiting for payment…' : stage === 'verifying' ? 'Confirming…' : `Pay ${formatMoney(fare.total)}`;

  if (!travelClass || !from || !to || !date) {
    return <MissingTrip backTo="/" />;
  }

  return (
    <div className="container max-w-5xl pb-32 pt-6 lg:pb-16">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          to={backToResults}
          state={location.state}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden /> Back to trains
        </Link>
        <Steps current={0} />
      </div>

      {search.isLoading && <PageSkeleton />}
      {search.isError && <Alert tone="error" title="We couldn't load this train">{search.error.message}</Alert>}
      {search.data && !train && <MissingTrip backTo={backToResults} />}

      {train && (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <form onSubmit={onPay} noValidate className="space-y-6" aria-label="Passenger details">
            <TripSummary train={train} travelClass={travelClass} date={date} />

            <section aria-labelledby="passengers-heading" className="space-y-3">
              <div className="flex items-end justify-between">
                <div>
                  <h1 id="passengers-heading" className="text-xl font-semibold">
                    Who&apos;s travelling?
                  </h1>
                  <p className="text-sm text-ink-muted">We pick the best seats together, honouring berth preferences.</p>
                </div>
              </div>

              {seats.isError && (
                <Alert tone="error" action={<Button size="sm" variant="secondary" onClick={() => seats.refetch()}>Retry</Button>}>
                  {seats.error.message}
                </Alert>
              )}

              <ul className="space-y-3">
                <AnimatePresence initial={false}>
                  {fields.map((field, index) => (
                    <PassengerFields
                      key={field.id}
                      index={index}
                      register={register}
                      errors={formState.errors}
                      gender={passengers?.[index]?.gender}
                      onGender={(value) => setValue(`passengers.${index}.gender`, value, { shouldValidate: formState.isSubmitted })}
                      travelClass={travelClass}
                      seat={allocation[index]}
                      seatsLoaded={Boolean(seats.data)}
                      onRemove={fields.length > 1 ? () => remove(index) : undefined}
                    />
                  ))}
                </AnimatePresence>
              </ul>

              {fields.length < MAX_PASSENGERS ? (
                <Button type="button" variant="secondary" className="w-full border-dashed" onClick={() => append(emptyPassenger())}>
                  <Plus className="size-4" aria-hidden /> Add passenger
                </Button>
              ) : (
                <p className="text-center text-sm text-ink-muted">Up to {MAX_PASSENGERS} passengers per booking.</p>
              )}
            </section>

            {user?.email && (
              <Card className="flex items-center gap-3 p-4 text-sm">
                <Mail className="size-4 shrink-0 text-ink-faint" aria-hidden />
                <p className="text-ink-soft">
                  Your e-ticket will be sent to <span className="font-medium text-ink">{user.email}</span>
                </p>
              </Card>
            )}
          </form>

          <aside className="lg:sticky lg:top-24">
            <FareSummary
              lines={fare.lines}
              total={fare.total}
              estimated={fare.estimated}
              onPay={onPay}
              paying={busy}
              disabled={!seats.data || busy}
              payLabel={payLabel}
            />
          </aside>
        </div>
      )}
    </div>
  );
}

function MissingTrip({ backTo }) {
  return (
    <Card className="flex flex-col items-center px-6 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-surface-muted text-ink-muted">
        <TrainFront className="size-6" aria-hidden />
      </span>
      <h1 className="mt-4 text-lg font-semibold">This train isn&apos;t available any more</h1>
      <p className="mt-1.5 max-w-sm text-sm text-ink-muted">It may have been cancelled or already departed. Pick another train.</p>
      <Button asChild className="mt-6">
        <Link to={backTo}>See trains</Link>
      </Button>
    </Card>
  );
}
