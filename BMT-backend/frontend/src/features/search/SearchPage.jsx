import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import { format, isBefore, startOfToday } from 'date-fns';
import { ArrowRight, ChevronDown, Pencil, SearchX, TrainFront } from 'lucide-react';
import { Alert, Button, Card, Skeleton } from '@/components/ui';
import { fromISODate, plural, toISODate } from '@/lib/format';
import { cleanClassCode } from './classPick';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { cn } from '@/lib/cn';
import { useTrainSearch } from './hooks';
import { DEPARTURE_WINDOWS, SORTS } from './journey';
import { DateStrip } from './components/DateStrip';
import { ResultFilters } from './components/ResultFilters';
import { SearchForm } from './components/SearchForm';
import { TrainCard } from './components/TrainCard';
import { prefetchWhenIdle } from '@/lib/prefetch';

const DEFAULT_FILTERS = { sort: 'departure', windows: [], classes: [], types: [] };

function applyFilters(trains, filters) {
  const windows = DEPARTURE_WINDOWS.filter((w) => filters.windows.includes(w.id));
  const sort = SORTS.find((s) => s.id === filters.sort) ?? SORTS[0];
  return trains
    .filter((t) => !windows.length || windows.some((w) => t.journey.departMinuteOfDay >= w.from && t.journey.departMinuteOfDay < w.to))
    .filter((t) => !filters.classes.length || filters.classes.some((c) => t.seatSummary?.classes?.[c]))
    .filter((t) => !filters.types.length || filters.types.includes(t.trainType))
    .sort(sort.compare);
}

function ResultsSkeleton() {
  return (
    <ul className="space-y-3" aria-label="Loading trains">
      {[0, 1, 2].map((i) => (
        <li key={i}>
          <Card className="space-y-5 p-5">
            <div className="flex justify-between">
              <Skeleton className="h-5 w-56" />
              <Skeleton className="h-5 w-32" />
            </div>
            <div className="flex items-center justify-between">
              <Skeleton className="h-10 w-28" />
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-10 w-28" />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[0, 1, 2, 3].map((j) => (
                <Skeleton key={j} className="h-14" />
              ))}
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}

function EmptyState({ icon: Icon = SearchX, title, children, action }) {
  return (
    <m.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="flex flex-col items-center px-6 py-14 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-surface-muted text-ink-muted">
          <Icon className="size-6" aria-hidden />
        </span>
        <h2 className="mt-4 text-lg font-semibold">{title}</h2>
        {children && <p className="mt-1.5 max-w-sm text-sm text-ink-muted">{children}</p>}
        {action && <div className="mt-6">{action}</div>}
      </Card>
    </m.div>
  );
}

export default function SearchPage() {
  useEffect(() => prefetchWhenIdle(() => import('@/features/booking/BookPage')), []);
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const from = params.get('from')?.toUpperCase();
  const to = params.get('to')?.toUpperCase();
  const rawDate = params.get('date');
  const date =
    rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) && !isBefore(fromISODate(rawDate), startOfToday()) ? rawDate : toISODate(new Date());

  const [editing, setEditing] = useState(false);
  // A class picked on the home page arrives as ?class=3A and starts the results filtered to it.
  const [filters, setFilters] = useState(() => {
    const picked = cleanClassCode(params.get('class'));
    return picked ? { ...DEFAULT_FILTERS, classes: [picked] } : DEFAULT_FILTERS;
  });
  const [showNotRunning, setShowNotRunning] = useState(false);
  const search = useTrainSearch({ from, to, date });

  const data = search.data;
  const fromName = data?.from?.resolved ?? from;
  const toName = data?.to?.resolved ?? to;
  useDocumentTitle(from && to ? `${from} to ${to}` : 'Search');

  const { running, notRunning, classes, types } = useMemo(() => {
    const trains = data?.trains ?? [];
    const isRunning = (t) => t.schedule?.status === 'ACTIVE';
    return {
      running: trains.filter(isRunning),
      notRunning: trains.filter((t) => !isRunning(t)),
      classes: [...new Set(trains.flatMap((t) => Object.keys(t.seatSummary?.classes ?? {})))],
      types: [...new Set(trains.map((t) => t.trainType).filter(Boolean))],
    };
  }, [data]);

  const visible = useMemo(() => applyFilters(running, filters), [running, filters]);

  if (!from || !to) return <Navigate to="/" replace />;

  const setDate = (next) => {
    const nextParams = new URLSearchParams(params);
    nextParams.set('date', next);
    setParams(nextParams, { replace: true });
  };

  const selectClass = (train, travelClass) => {
    const query = new URLSearchParams({ class: travelClass, from: train.from.code, to: train.to.code, date });
    navigate(`/book/${train.schedule.scheduleId}?${query}`, { state: { train } });
  };

  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className="container space-y-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="flex items-center gap-2 truncate text-lg font-semibold sm:text-xl">
                <span className="truncate">{fromName}</span>
                <ArrowRight className="size-4 shrink-0 text-ink-faint" aria-hidden />
                <span className="sr-only">to</span>
                <span className="truncate">{toName}</span>
              </h1>
              <p className="text-sm text-ink-muted">
                {format(fromISODate(date), 'EEEE, d MMMM')}
                {data && !data.message && ` · ${plural(running.length, 'train')}`}
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setEditing((v) => !v)} aria-expanded={editing}>
              <Pencil className="size-3.5" aria-hidden /> {editing ? 'Close' : 'Modify'}
            </Button>
          </div>

          <AnimatePresence initial={false}>
            {editing && (
              <m.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {/* Not clipped: the station dropdowns must be able to overflow. */}
                <div className="pb-1 pt-1">
                  <SearchForm
                    key={`${from}-${to}-${date}`}
                    layout="compact"
                    initial={{
                      from: { code: from, name: fromName },
                      to: { code: to, name: toName },
                      date,
                    }}
                    onSearched={() => setEditing(false)}
                  />
                </div>
              </m.div>
            )}
          </AnimatePresence>

          <DateStrip value={date} onChange={setDate} />
        </div>
      </section>

      <section className="container space-y-4 py-6" aria-live="polite" aria-busy={search.isLoading}>
        {running.length > 0 && (
          <ResultFilters filters={filters} onChange={setFilters} availableClasses={classes} availableTypes={types} />
        )}

        {search.isLoading && <ResultsSkeleton />}

        {search.isError && (
          <Alert
            tone="error"
            title="We couldn't load trains"
            action={
              <Button size="sm" variant="secondary" onClick={() => search.refetch()}>
                Try again
              </Button>
            }
          >
            {search.error.message}
          </Alert>
        )}

        {data?.message && (
          <EmptyState title="We couldn't find that station" action={<Button onClick={() => setEditing(true)}>Change stations</Button>}>
            {data.message}
          </EmptyState>
        )}

        {data && !data.message && data.trains.length === 0 && (
          <EmptyState
            icon={TrainFront}
            title="No direct trains on this route"
            action={<Button onClick={() => setEditing(true)}>Change stations</Button>}
          >
            Try a nearby station or a bigger junction close to {toName}.
          </EmptyState>
        )}

        {data && running.length === 0 && notRunning.length > 0 && (
          <EmptyState icon={TrainFront} title={`No trains on ${format(fromISODate(date), 'EEE, d MMM')}`}>
            {plural(notRunning.length, 'train')} run on this route on other days. Pick another date above.
          </EmptyState>
        )}

        {running.length > 0 && visible.length === 0 && (
          <EmptyState
            title="No trains match your filters"
            action={
              <Button variant="secondary" onClick={() => setFilters((f) => ({ ...DEFAULT_FILTERS, sort: f.sort }))}>
                Clear filters
              </Button>
            }
          />
        )}

        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {visible.map((train, index) => (
              <TrainCard key={train.trainId} train={train} index={index} onSelectClass={selectClass} />
            ))}
          </AnimatePresence>
        </ul>

        {running.length > 0 && notRunning.length > 0 && (
          <div className="pt-4">
            <button
              type="button"
              onClick={() => setShowNotRunning((v) => !v)}
              aria-expanded={showNotRunning}
              className="flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
            >
              {plural(notRunning.length, 'more train')} on this route, not running this day
              <ChevronDown className={cn('size-4 transition-transform', showNotRunning && 'rotate-180')} aria-hidden />
            </button>
            {showNotRunning && (
              <ul className="mt-3 space-y-3 opacity-80">
                {notRunning.map((train, index) => (
                  <TrainCard key={train.trainId} train={train} index={index} onSelectClass={selectClass} />
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </>
  );
}
