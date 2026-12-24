import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui';
import { cn } from '@/lib/cn';
import { plural } from '@/lib/format';
import { formatTime } from '@/features/search/journey';
import { statusInfo } from '@/features/booking/status';
import { routeOf } from '@/features/booking/tripView';

/** One booking in "My trips": date block, route, train, status. The whole card opens the ticket. */
export function TripCard({ booking, muted }) {
  const route = routeOf(booking);
  const day = new Date(booking.departureDate);
  const status = statusInfo(booking.status);

  return (
    <Link
      to={`/trips/${booking.id}`}
      state={{ trip: route.departure ? route : undefined }}
      className={cn(
        'group flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card sm:p-5',
        muted && 'bg-surface-subtle/60',
      )}
    >
      <div className={cn('flex w-14 shrink-0 flex-col items-center rounded-xl py-2', muted ? 'bg-surface-muted text-ink-muted' : 'bg-brand-50 text-brand-700')}>
        <span className="text-[11px] font-semibold uppercase tracking-wide">{format(day, 'MMM')}</span>
        <span className="text-xl font-semibold leading-tight tabular">{format(day, 'd')}</span>
        <span className="text-[11px] font-medium">{format(day, 'EEE')}</span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 font-semibold">
          {route.from && route.to ? (
            <>
              <span className="truncate">{route.from.name ?? route.from.code}</span>
              <ArrowRight className="size-3.5 shrink-0 text-ink-faint" aria-hidden />
              <span className="sr-only">to</span>
              <span className="truncate">{route.to.name ?? route.to.code}</span>
            </>
          ) : (
            <span className="truncate">{booking.trainName}</span>
          )}
        </p>
        <p className="mt-0.5 truncate text-sm text-ink-muted">
          {route.departure && <span className="font-medium text-ink-soft">{formatTime(route.departure)} · </span>}
          {booking.trainName} #{booking.trainNumber} · {booking.travelClass} · {plural(booking.passengers?.length ?? booking.seatCount, 'passenger')}
        </p>
        <p className="mt-1 font-mono text-xs text-ink-faint">PNR {booking.pnr}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Badge tone={status.tone} className="hidden sm:inline-flex">
          {status.label}
        </Badge>
        <span className={cn('size-2 rounded-full sm:hidden', TONE_DOT[status.tone])} aria-label={status.label} />
        <ChevronRight className="size-4 text-ink-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
      </div>
    </Link>
  );
}

const TONE_DOT = {
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  brand: 'bg-brand-500',
  neutral: 'bg-ink-faint',
};
