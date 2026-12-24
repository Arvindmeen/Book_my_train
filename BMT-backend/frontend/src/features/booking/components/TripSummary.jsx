import { addDays, format } from 'date-fns';
import { ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui';
import { formatDuration, fromISODate, plural } from '@/lib/format';
import { CLASS_INFO, formatTime } from '@/features/search/journey';

/** The journey being booked: train, date, times and class. */
export function TripSummary({ train, travelClass, date }) {
  const { journey } = train;
  const boardDate = addDays(fromISODate(date), journey.boardDayShift ?? 0);
  const arriveDate = addDays(boardDate, journey.arrivalDayShift ?? 0);

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">
          {train.trainName} <span className="font-medium text-ink-muted">#{train.trainNumber}</span>
        </p>
        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
          {travelClass} · {CLASS_INFO[travelClass]?.label}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="min-w-0">
          <p className="text-xl font-semibold tabular">{formatTime(journey.departure)}</p>
          <p className="truncate text-sm text-ink-soft">
            <span className="font-semibold">{train.from.code}</span> · {train.from.name}
          </p>
          <p className="text-xs text-ink-muted">{format(boardDate, 'EEE, d MMM')}</p>
        </div>
        <div className="flex flex-col items-center text-xs text-ink-muted">
          <span>{formatDuration(journey.duration)}</span>
          <ArrowRight className="my-0.5 size-4 text-ink-faint" aria-hidden />
          {journey.stopsBetween != null && <span>{journey.stopsBetween ? plural(journey.stopsBetween, 'stop') : 'Non-stop'}</span>}
        </div>
        <div className="min-w-0 text-right">
          <p className="text-xl font-semibold tabular">{formatTime(journey.arrival)}</p>
          <p className="truncate text-sm text-ink-soft">
            <span className="font-semibold">{train.to.code}</span> · {train.to.name}
          </p>
          <p className="text-xs text-ink-muted">{format(arriveDate, 'EEE, d MMM')}</p>
        </div>
      </div>
    </Card>
  );
}
