import { useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { addDays, format } from 'date-fns';
import { ChevronDown } from 'lucide-react';
import { Badge, Card } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatDuration, fromISODate, plural } from '@/lib/format';
import { useSeen } from '../hooks';
import { formatTime, trainTypeLabel, WEEKDAYS } from '../journey';
import { ClassOptions } from './ClassOptions';

function RunningDays({ days }) {
  const set = new Set(days);
  if (set.size === 7) return <span className="text-xs text-ink-muted">Runs daily</span>;
  return (
    <span className="flex gap-0.5" role="img" aria-label={`Runs on ${days.map((d) => format(addDays(new Date(2023, 0, 1), d), 'EEEE')).join(', ')}`}>
      {WEEKDAYS.map((letter, day) => (
        <span
          key={day}
          aria-hidden
          className={cn('grid size-[18px] place-items-center rounded text-[10px] font-semibold', set.has(day) ? 'bg-brand-50 text-brand-700' : 'text-ink-faint/60')}
        >
          {letter}
        </span>
      ))}
    </span>
  );
}

function Stop({ time, code, name, align = 'left', note }) {
  return (
    <div className={cn('min-w-0', align === 'right' && 'text-right')}>
      <p className="text-2xl font-semibold tabular tracking-tight text-ink">{formatTime(time)}</p>
      <p className="truncate text-sm text-ink-soft">
        <span className="font-semibold">{code}</span> <span className="text-ink-muted">· {name}</span>
      </p>
      {note && <p className="text-xs font-medium text-amber-700">{note}</p>}
    </div>
  );
}

function RouteTimeline({ segment }) {
  return (
    <ol className="relative ml-1 space-y-0 border-l-2 border-dashed border-line pl-5">
      {segment.map((stop, i) => {
        const edge = i === 0 || i === segment.length - 1;
        return (
          <li key={stop.sequenceNumber} className="relative py-1.5">
            <span
              aria-hidden
              className={cn(
                'absolute -left-[27px] top-1/2 size-3 -translate-y-1/2 rounded-full border-2 bg-surface',
                edge ? 'border-brand-600 bg-brand-600' : 'border-line-strong',
              )}
            />
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span className={cn('truncate', edge ? 'font-semibold text-ink' : 'text-ink-soft')}>
                {stop.stationName} <span className="text-xs text-ink-faint">{stop.stationCode}</span>
              </span>
              <span className="shrink-0 tabular text-ink-muted">
                {i === 0 ? formatTime(stop.departureTime) : formatTime(stop.arrivalTime)}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function TrainCard({ train, onSelectClass, selectedClass, index = 0 }) {
  const [ref, seen] = useSeen();
  const [showRoute, setShowRoute] = useState(false);
  const { journey, schedule } = train;
  const classCodes = Object.keys(train.seatSummary?.classes ?? {});

  const boardsLater = schedule && journey.boardDayShift > 0;
  const boardDate = boardsLater ? format(addDays(fromISODate(schedule.departureDate.slice(0, 10)), journey.boardDayShift), 'EEE, d MMM') : null;

  return (
    <m.li
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25, delay: Math.min(index, 6) * 0.04 }}
    >
      <Card className="overflow-hidden transition-shadow hover:shadow-pop">
        <div className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="flex min-w-0 items-center gap-2">
              <h2 className="truncate text-base font-semibold">{train.trainName}</h2>
              <span className="shrink-0 text-sm font-medium text-ink-muted">#{train.trainNumber}</span>
              {train.trainType && train.trainType !== 'EXPRESS' && <Badge tone="brand">{trainTypeLabel(train.trainType)}</Badge>}
            </div>
            <RunningDays days={train.runningDays ?? []} />
          </div>

          <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
            <Stop time={journey.departure} code={train.from.code} name={train.from.name} note={boardDate && `Boards ${boardDate}`} />
            <div className="flex w-20 flex-col items-center text-center sm:w-36">
              <span className="text-xs font-medium text-ink-soft">{formatDuration(journey.duration)}</span>
              <span aria-hidden className="relative my-1.5 h-px w-full bg-line-strong">
                <span className="absolute -left-0.5 -top-[3px] size-[7px] rounded-full bg-ink-faint" />
                <span className="absolute -right-0.5 -top-[3px] size-[7px] rounded-full bg-brand-600" />
              </span>
              <span className="text-[11px] text-ink-muted">
                {journey.stopsBetween === 0 ? 'Non-stop' : journey.stopsBetween != null ? plural(journey.stopsBetween, 'stop') : ''}
              </span>
            </div>
            <Stop
              time={journey.arrival}
              code={train.to.code}
              name={train.to.name}
              align="right"
              note={journey.arrivalDayShift > 0 && `+${plural(journey.arrivalDayShift, 'day')}`}
            />
          </div>

          <div className="mt-5">
            {schedule?.status === 'ACTIVE' ? (
              <ClassOptions
                scheduleId={schedule.scheduleId}
                classCodes={classCodes}
                visible={seen}
                selectedClass={selectedClass}
                onSelect={(code, cls) => onSelectClass(train, code, cls)}
              />
            ) : (
              <p className="rounded-xl bg-surface-subtle px-4 py-3 text-sm text-ink-muted">Not running on this date.</p>
            )}
          </div>
        </div>

        {journey.segment.length > 1 && (
          <div className="border-t border-line">
            <button
              type="button"
              onClick={() => setShowRoute((v) => !v)}
              aria-expanded={showRoute}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink sm:px-5"
            >
              <span>
                {showRoute ? 'Hide' : 'View'} route{journey.distance ? ` · ${journey.distance} km` : ''}
              </span>
              <ChevronDown className={cn('size-4 transition-transform', showRoute && 'rotate-180')} aria-hidden />
            </button>
            <AnimatePresence initial={false}>
              {showRoute && (
                <m.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-4 pt-1 sm:px-6">
                    <RouteTimeline segment={journey.segment} />
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </Card>
    </m.li>
  );
}
