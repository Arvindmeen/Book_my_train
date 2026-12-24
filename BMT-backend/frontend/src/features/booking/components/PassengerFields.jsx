import { AnimatePresence, m } from 'framer-motion';
import { Armchair, Clock3, Trash2 } from 'lucide-react';
import { FieldMessage } from '@/components/ui';
import { cn } from '@/lib/cn';
import { BERTHS, GENDERS, hasBerths } from '../schema';

const inputClass = (invalid) =>
  cn(
    'h-11 w-full rounded-xl border bg-surface px-3.5 text-[15px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink-faint',
    'focus:border-brand-500 focus:shadow-focus',
    invalid ? 'border-rose-400' : 'border-line',
  );

function seatLabel(seat) {
  if (!seat) return null;
  const type = BERTHS.find((b) => b.value === seat.seatType)?.label ?? seat.seatType?.toLowerCase();
  return `${seat.coach ? `${seat.coach} · ` : ''}Seat ${seat.seatNumber}${type ? ` · ${type}` : ''}`;
}

function GenderToggle({ value, onChange, name, invalid }) {
  return (
    <div role="radiogroup" aria-label="Gender" aria-invalid={invalid || undefined} className="flex h-11 rounded-xl bg-surface-muted p-1">
      {GENDERS.map((g) => (
        <button
          key={g.value}
          type="button"
          role="radio"
          aria-checked={value === g.value}
          name={name}
          onClick={() => onChange(g.value)}
          className={cn(
            'flex-1 rounded-lg text-sm font-medium transition-all',
            value === g.value ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink',
            invalid && !value && 'text-rose-700',
          )}
        >
          {g.label}
        </button>
      ))}
    </div>
  );
}

/** One passenger row: name, age, gender, berth preference, and the seat they'll get. */
export function PassengerFields({ index, register, errors, gender, onGender, travelClass, seat, seatsLoaded, onRemove }) {
  const prefix = `passengers.${index}`;
  const e = errors?.passengers?.[index] ?? {};
  const id = (field) => `p${index}-${field}`;

  return (
    <m.li
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginTop: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-line bg-surface p-4 sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">Passenger {index + 1}</h2>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="-mr-1.5 grid size-8 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-rose-50 hover:text-rose-700"
            aria-label={`Remove passenger ${index + 1}`}
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_96px]">
        <div className="space-y-1.5">
          <label htmlFor={id('name')} className="text-xs font-medium text-ink-muted">
            Full name (as on ID)
          </label>
          <input id={id('name')} autoComplete="name" className={inputClass(e.name)} aria-invalid={e.name ? true : undefined} {...register(`${prefix}.name`)} />
          <FieldMessage error={e.name?.message} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={id('age')} className="text-xs font-medium text-ink-muted">
            Age
          </label>
          <input
            id={id('age')}
            inputMode="numeric"
            maxLength={3}
            className={inputClass(e.age)}
            aria-invalid={e.age ? true : undefined}
            {...register(`${prefix}.age`)}
          />
          <FieldMessage error={e.age?.message} />
        </div>
      </div>

      <div className={cn('mt-3 grid gap-3', hasBerths(travelClass) && 'sm:grid-cols-2')}>
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-ink-muted">Gender</span>
          <GenderToggle value={gender} onChange={onGender} name={id('gender')} invalid={Boolean(e.gender)} />
          <FieldMessage error={e.gender?.message} />
        </div>
        {hasBerths(travelClass) && (
          <div className="space-y-1.5">
            <label htmlFor={id('berth')} className="text-xs font-medium text-ink-muted">
              Berth preference
            </label>
            <select id={id('berth')} className={cn(inputClass(false), 'appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9')} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} {...register(`${prefix}.berthPreference`)}>
              {BERTHS.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {seatsLoaded && (
          <m.p
            key={seat ? seat.seatId : 'wl'}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className={cn(
              'mt-4 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium',
              seat ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800',
            )}
          >
            {seat ? <Armchair className="size-4" aria-hidden /> : <Clock3 className="size-4" aria-hidden />}
            {seat ? seatLabel(seat) : 'Waitlisted — confirmed automatically if a seat frees up'}
          </m.p>
        )}
      </AnimatePresence>
    </m.li>
  );
}
