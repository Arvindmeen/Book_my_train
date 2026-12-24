import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { m } from 'framer-motion';
import { addDays } from 'date-fns';
import { ArrowUpDown, Search, X } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { toISODate } from '@/lib/format';
import { recentStations, useRecentSearches } from '../recentSearches';
import { searchUrl } from '../dates';
import { useClassPick } from '../classPick';
import { DateField } from './DateField';
import { StationField } from './StationField';

/**
 * From → To → Date → Search. The whole booking journey starts here.
 * `layout="hero"` stacks on mobile and goes single-row on desktop; `layout="compact"` is the results-page bar.
 */
export function SearchForm({ initial, layout = 'hero', onSearched }) {
  const navigate = useNavigate();
  const { items, add } = useRecentSearches();
  const compact = layout === 'compact';
  const pickedClass = useClassPick((s) => s.code);
  const clearClass = useClassPick((s) => s.clear);
  const travelClass = compact ? undefined : (pickedClass ?? undefined);
  const [from, setFrom] = useState(initial?.from ?? null);
  const [to, setTo] = useState(initial?.to ?? null);
  const [date, setDate] = useState(initial?.date ?? toISODate(new Date()));
  const [errors, setErrors] = useState({});
  const [swapTurns, setSwapTurns] = useState(0);
  const toRef = useRef(null);
  const dateRef = useRef(null);

  const recent = recentStations(items);

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!from) nextErrors.from = 'Choose a station from the list';
    if (!to) nextErrors.to = 'Choose a station from the list';
    if (from && to && from.code === to.code) nextErrors.to = 'Pick a different station';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    add({ from, to });
    navigate(searchUrl({ from, to, date, travelClass }));
    onSearched?.();
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
    setSwapTurns((n) => n + 1);
  };

  return (
    <form onSubmit={submit} noValidate aria-label="Search trains">
      <div className={cn('grid gap-3', compact ? 'lg:grid-cols-[1fr_auto_1fr_240px_auto]' : 'lg:grid-cols-[1fr_auto_1fr_220px_auto]', 'lg:items-start')}>
        <div className="relative grid gap-3 lg:contents">
          <StationField
            label="From"
            placeholder="Leaving from"
            value={from}
            onChange={(v) => {
              setFrom(v);
              setErrors((e) => ({ ...e, from: undefined }));
            }}
            onPicked={() => !to && toRef.current?.focus()}
            recent={recent}
            excludeCode={to?.code}
            error={errors.from}
            className="h-14"
          />
          <m.button
            type="button"
            onClick={swap}
            animate={{ rotate: swapTurns * 180 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            aria-label="Swap stations"
            className={cn(
              'z-10 grid size-10 place-items-center rounded-full border border-line bg-surface text-ink-soft shadow-xs transition-colors hover:border-brand-300 hover:text-brand-700',
              'absolute right-5 top-[44px] size-9 lg:static lg:mt-[10px] lg:size-9',
            )}
          >
            <ArrowUpDown className="size-4 lg:rotate-90" aria-hidden />
          </m.button>
          <StationField
            ref={toRef}
            label="To"
            placeholder="Going to"
            value={to}
            onChange={(v) => {
              setTo(v);
              setErrors((e) => ({ ...e, to: undefined }));
            }}
            onPicked={() => dateRef.current?.focus()}
            recent={recent}
            excludeCode={from?.code}
            error={errors.to}
            className="h-14"
          />
        </div>
        <DateField ref={dateRef} value={date} onChange={setDate} className="h-14" />
        <Button type="submit" size="lg" className="h-12 lg:h-14 lg:px-7">
          <Search className="size-5" aria-hidden />
          {compact ? 'Search' : 'Search trains'}
        </Button>
      </div>

      {!compact && (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <DateShortcuts value={date} onChange={setDate} />
            {travelClass && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gold-100 py-1 pl-3 pr-1 text-sm font-medium text-gold-800">
                Only {travelClass}
                <button
                  type="button"
                  onClick={clearClass}
                  aria-label={`Stop filtering to ${travelClass}`}
                  className="grid size-5 place-items-center rounded-full hover:bg-gold-200"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </span>
            )}
          </div>
          {items.length > 0 && (
            <RecentRoutes
              items={items}
              onSelect={(route) => {
                add(route);
                navigate(searchUrl({ ...route, date, travelClass }));
              }}
            />
          )}
        </div>
      )}
    </form>
  );
}

function RecentRoutes({ items, onSelect }) {
  return (
    <div className="flex min-w-0 items-center gap-2 overflow-x-auto">
      <span className="shrink-0 text-xs font-medium text-ink-faint">Recent</span>
      {items.map((route) => (
        <button
          key={`${route.from.code}-${route.to.code}`}
          type="button"
          onClick={() => onSelect(route)}
          title={`${route.from.name} to ${route.to.name}`}
          className="shrink-0 rounded-full bg-surface-muted px-3 py-1 text-sm font-medium text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-700"
        >
          {route.from.code} → {route.to.code}
        </button>
      ))}
    </div>
  );
}

function DateShortcuts({ value, onChange }) {
  const today = new Date();
  const options = [
    { label: 'Today', date: toISODate(today) },
    { label: 'Tomorrow', date: toISODate(addDays(today, 1)) },
    { label: 'Day after', date: toISODate(addDays(today, 2)) },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          onClick={() => onChange(option.date)}
          aria-pressed={value === option.date}
          className={cn(
            'rounded-full border px-3 py-1 text-sm font-medium transition-colors',
            value === option.date
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
