import { AnimatePresence, m } from 'framer-motion';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { emptyStop } from '../routeStops';

const field =
  'h-10 w-full rounded-lg border border-line bg-surface px-2.5 text-sm outline-none transition-[border-color,box-shadow] focus:border-brand-500 focus:shadow-focus disabled:bg-surface-muted disabled:text-ink-faint';

/** Ordered list of stops: station, arrival, departure, distance. Rows reflow into a card on phones. */
export function RouteEditor({ stops, onChange, stations, errors = {} }) {
  const update = (i, patch) => onChange(stops.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const move = (i, dir) => {
    const next = [...stops];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="hidden grid-cols-[28px_1fr_104px_104px_96px_84px] gap-2 px-1 text-xs font-medium text-ink-muted md:grid">
        <span>#</span>
        <span>Station</span>
        <span>Arrives</span>
        <span>Departs</span>
        <span>Km from origin</span>
        <span />
      </div>
      <ol className="space-y-2">
        <AnimatePresence initial={false}>
          {stops.map((stop, i) => {
            const first = i === 0;
            const last = i === stops.length - 1;
            const id = (f) => `stop-${i}-${f}`;
            return (
              <m.li
                key={stop.key ?? i}
                layout
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={cn('rounded-xl border bg-surface p-3 md:border-0 md:p-0', errors[i] ? 'border-rose-300' : 'border-line')}
              >
                <div className="grid grid-cols-2 items-center gap-2 md:grid-cols-[28px_1fr_104px_104px_96px_84px]">
                  <span className="col-span-2 text-xs font-semibold text-ink-muted md:col-span-1 md:text-center md:text-sm">
                    <span className="md:hidden">{first ? 'Origin' : last ? 'Destination' : `Stop ${i}`}</span>
                    <span className="hidden md:inline">{i + 1}</span>
                  </span>
                  <div className="col-span-2 md:col-span-1">
                    <label htmlFor={id('station')} className="sr-only">
                      Station {i + 1}
                    </label>
                    <select id={id('station')} value={stop.stationId} onChange={(e) => update(i, { stationId: e.target.value })} className={field} aria-invalid={Boolean(errors[i]) || undefined}>
                      <option value="">Choose station…</option>
                      {stations.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code} · {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={id('arr')} className="mb-1 block text-xs text-ink-muted md:sr-only">
                      Arrives
                    </label>
                    <input id={id('arr')} type="time" disabled={first} value={first ? '' : stop.arrivalTime} onChange={(e) => update(i, { arrivalTime: e.target.value })} className={field} />
                  </div>
                  <div>
                    <label htmlFor={id('dep')} className="mb-1 block text-xs text-ink-muted md:sr-only">
                      Departs
                    </label>
                    <input id={id('dep')} type="time" disabled={last} value={last ? '' : stop.departureTime} onChange={(e) => update(i, { departureTime: e.target.value })} className={field} />
                  </div>
                  <div>
                    <label htmlFor={id('km')} className="mb-1 block text-xs text-ink-muted md:sr-only">
                      Km from origin
                    </label>
                    <input
                      id={id('km')}
                      inputMode="decimal"
                      disabled={first}
                      value={first ? '0' : stop.distanceFromOrigin}
                      onChange={(e) => update(i, { distanceFromOrigin: e.target.value.replace(/[^\d.]/g, '') })}
                      className={cn(field, 'tabular')}
                    />
                  </div>
                  <div className="flex items-end justify-end gap-0.5 self-end md:self-center">
                    <button type="button" disabled={first} onClick={() => move(i, -1)} className="grid size-8 place-items-center rounded-lg text-ink-faint hover:bg-surface-muted hover:text-ink disabled:opacity-30" aria-label={`Move stop ${i + 1} up`}>
                      <ArrowUp className="size-4" aria-hidden />
                    </button>
                    <button type="button" disabled={last} onClick={() => move(i, 1)} className="grid size-8 place-items-center rounded-lg text-ink-faint hover:bg-surface-muted hover:text-ink disabled:opacity-30" aria-label={`Move stop ${i + 1} down`}>
                      <ArrowDown className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      disabled={stops.length <= 2}
                      onClick={() => onChange(stops.filter((_, j) => j !== i))}
                      className="grid size-8 place-items-center rounded-lg text-ink-faint hover:bg-rose-50 hover:text-rose-700 disabled:opacity-30"
                      aria-label={`Remove stop ${i + 1}`}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                </div>
                {errors[i] && <p className="mt-1.5 text-xs font-medium text-rose-700 md:pl-9">{errors[i]}</p>}
              </m.li>
            );
          })}
        </AnimatePresence>
      </ol>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="border-dashed"
        onClick={() => onChange([...stops.slice(0, -1), { ...emptyStop(), key: crypto.randomUUID() }, stops[stops.length - 1]])}
      >
        <Plus className="size-4" aria-hidden /> Add stop before destination
      </Button>
      {errors.form && <p className="text-sm font-medium text-rose-700">{errors.form}</p>}
    </div>
  );
}
