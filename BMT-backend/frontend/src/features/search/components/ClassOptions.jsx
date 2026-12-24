import { m } from 'framer-motion';
import { Skeleton } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatMoney } from '@/lib/format';
import { useAvailability } from '../hooks';
import { CLASS_INFO, CLASS_ORDER } from '../journey';

function status(cls) {
  if (!cls) return { tone: 'unknown', text: '—' };
  if (cls.available > 0) return { tone: 'available', text: `${cls.available} available` };
  return { tone: 'waitlist', text: 'Waitlist' };
}

const TONE = {
  available: 'text-emerald-700',
  waitlist: 'text-amber-700',
  unknown: 'text-ink-muted',
};

/**
 * One tile per travel class with live availability and fare. Tapping a tile starts booking.
 * Classes come from the search index right away; seat counts and fares load when the card is on screen.
 */
export function ClassOptions({ scheduleId, classCodes, visible, selectedClass, onSelect }) {
  const availability = useAvailability(scheduleId, visible);
  const live = availability.data?.classes ?? {};

  const codes = [...classCodes]
    .filter((code) => !availability.data || live[code]?.totalSeats > 0)
    .sort((a, b) => CLASS_ORDER.indexOf(a) - CLASS_ORDER.indexOf(b));

  if (availability.isError) {
    return (
      <p className="text-sm text-ink-muted">
        Couldn&apos;t load seats.{' '}
        <button type="button" onClick={() => availability.refetch()} className="font-medium text-brand-700 hover:text-brand-800 hover:underline underline-offset-4">
          Retry
        </button>
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {codes.map((code, i) => {
        const cls = live[code];
        const loading = !availability.data;
        const { tone, text } = status(cls);
        const highlighted = selectedClass === code;
        return (
          <m.li key={code} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
            <button
              type="button"
              disabled={loading}
              onClick={() => onSelect(code, cls)}
              className={cn(
                'group flex w-full flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-[border-color,background-color,box-shadow,transform] active:scale-[0.98]',
                'hover:border-brand-400 hover:bg-brand-50/50 hover:shadow-xs disabled:cursor-wait disabled:hover:border-line disabled:hover:bg-surface',
                highlighted ? 'border-brand-400 bg-brand-50/40' : 'border-line bg-surface',
              )}
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">{code}</span>
                {loading ? (
                  <Skeleton className="h-4 w-12" />
                ) : (
                  <span className="text-sm font-semibold tabular text-ink">{cls?.fare != null ? formatMoney(cls.fare) : ''}</span>
                )}
              </span>
              <span className="mt-1 flex w-full items-center justify-between gap-2">
                {loading ? (
                  <Skeleton className="h-3.5 w-20" />
                ) : (
                  <span className={cn('text-xs font-medium', TONE[tone])}>{text}</span>
                )}
                <span className="truncate text-[11px] text-ink-faint">{CLASS_INFO[code]?.label}</span>
              </span>
            </button>
          </m.li>
        );
      })}
    </ul>
  );
}
