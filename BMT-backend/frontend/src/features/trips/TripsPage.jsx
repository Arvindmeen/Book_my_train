import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import { Search, TrainFront } from 'lucide-react';
import { Alert, Button, Card, Skeleton } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { useTrips } from '@/features/booking/hooks';
import { groupTrips } from '@/features/booking/tripView';
import { TripCard } from './components/TripCard';

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past & cancelled' },
];

function Empty({ tab }) {
  return (
    <Card className="flex flex-col items-center px-6 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
        <TrainFront className="size-6" aria-hidden />
      </span>
      <h2 className="mt-4 text-lg font-semibold">{tab === 'upcoming' ? 'No upcoming trips' : 'Nothing here yet'}</h2>
      <p className="mt-1.5 max-w-sm text-sm text-ink-muted">
        {tab === 'upcoming' ? 'When you book a ticket it shows up here, with live status.' : 'Trips you have taken or cancelled appear here.'}
      </p>
      {tab === 'upcoming' && (
        <Button asChild className="mt-6">
          <Link to="/">
            <Search className="size-4" aria-hidden /> Find a train
          </Link>
        </Button>
      )}
    </Card>
  );
}

export default function TripsPage() {
  useDocumentTitle('My trips');
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'past' ? 'past' : 'upcoming';
  const trips = useTrips();
  const groups = useMemo(() => groupTrips(trips.data ?? []), [trips.data]);
  const list = groups[tab];

  return (
    <div className="container max-w-3xl py-8 sm:py-10">
      <h1 className="text-2xl font-semibold">My trips</h1>

      <div role="tablist" aria-label="Trips" className="mt-5 inline-flex rounded-xl bg-surface-muted p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setParams(t.id === 'upcoming' ? {} : { tab: t.id }, { replace: true })}
            className={cn('relative rounded-lg px-4 py-1.5 text-sm font-medium transition-colors', tab === t.id ? 'text-ink' : 'text-ink-muted hover:text-ink')}
          >
            {tab === t.id && <m.span layoutId="trips-tab" className="absolute inset-0 rounded-lg bg-surface shadow-xs" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="relative">
              {t.label}
              {trips.data && t.id === 'upcoming' && groups.upcoming.length > 0 && (
                <span className="ml-1.5 rounded-full bg-brand-600 px-1.5 text-[11px] font-semibold text-white tabular">{groups.upcoming.length}</span>
              )}
            </span>
          </button>
        ))}
      </div>

      <div role="tabpanel" className="mt-6 space-y-3">
        {trips.isLoading && [0, 1, 2].map((i) => <Skeleton key={i} className="h-[104px] w-full rounded-2xl" />)}
        {trips.isError && (
          <Alert tone="error" title="We couldn't load your trips" action={<Button size="sm" variant="secondary" onClick={() => trips.refetch()}>Retry</Button>}>
            {trips.error.message}
          </Alert>
        )}
        {trips.data && list.length === 0 && !trips.hasNextPage && <Empty tab={tab} />}

        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((booking, i) => (
            <m.div
              key={booking.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 8) * 0.03 } }}
              exit={{ opacity: 0 }}
            >
              <TripCard booking={booking} muted={tab === 'past'} />
            </m.div>
          ))}
        </AnimatePresence>

        {trips.hasNextPage && (
          <Button variant="secondary" className="w-full" onClick={() => trips.fetchNextPage()} loading={trips.isFetchingNextPage}>
            Show older bookings
          </Button>
        )}
      </div>
    </div>
  );
}
