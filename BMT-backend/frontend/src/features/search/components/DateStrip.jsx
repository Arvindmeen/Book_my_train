import { useEffect, useRef } from 'react';
import { addDays, differenceInCalendarDays, format, max } from 'date-fns';
import { m } from 'framer-motion';
import { cn } from '@/lib/cn';
import { fromISODate, toISODate } from '@/lib/format';
import { MAX_DAYS_AHEAD } from '../dates';

/** Two weeks of dates around the selected one; tap to re-run the search for another day. */
export function DateStrip({ value, onChange }) {
  const selected = fromISODate(value);
  const today = new Date();
  const start = max([today, addDays(selected, -3)]);
  const days = Array.from({ length: 14 }, (_, i) => addDays(start, i)).filter(
    (d) => differenceInCalendarDays(d, today) <= MAX_DAYS_AHEAD,
  );
  const activeRef = useRef(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [value]);

  return (
    <nav aria-label="Change travel date" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
      <ul className="flex gap-2">
        {days.map((day) => {
          const iso = toISODate(day);
          const active = iso === value;
          return (
            <li key={iso}>
              <button
                ref={active ? activeRef : undefined}
                type="button"
                onClick={() => onChange(iso)}
                aria-current={active ? 'date' : undefined}
                className={cn(
                  'relative flex w-[58px] flex-col items-center rounded-xl py-2 text-center transition-colors',
                  active ? 'text-white' : 'bg-surface text-ink-soft shadow-xs ring-1 ring-line hover:ring-line-strong',
                )}
              >
                {active && (
                  <m.span
                    layoutId="date-strip-active"
                    className="absolute inset-0 rounded-xl bg-brand-600"
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                )}
                <span className={cn('relative text-[11px] font-medium uppercase', active ? 'text-white/90' : 'text-ink-muted')}>
                  {format(day, 'EEE')}
                </span>
                <span className="relative text-lg font-semibold tabular leading-tight">{format(day, 'd')}</span>
                <span className={cn('relative text-[11px]', active ? 'text-white/90' : 'text-ink-faint')}>{format(day, 'MMM')}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
