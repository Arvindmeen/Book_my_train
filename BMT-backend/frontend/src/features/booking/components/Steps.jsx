import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';

const STEPS = ['Passengers', 'Payment', 'Ticket'];

/** Where the traveller is in the booking: Passengers → Payment → Ticket. */
export function Steps({ current }) {
  return (
    <ol className="flex items-center gap-2 text-sm" aria-label="Booking progress">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex items-center gap-2" aria-current={active ? 'step' : undefined}>
            <span
              className={cn(
                'grid size-6 place-items-center rounded-full text-xs font-semibold transition-colors',
                done && 'bg-brand-600 text-white',
                active && 'bg-brand-50 text-brand-700 ring-2 ring-brand-600',
                !done && !active && 'bg-surface-muted text-ink-faint',
              )}
            >
              {done ? <Check className="size-3.5" aria-hidden /> : i + 1}
            </span>
            <span className={cn('font-medium', active ? 'text-ink' : 'text-ink-muted', !active && 'hidden sm:inline')}>{label}</span>
            {i < STEPS.length - 1 && <span aria-hidden className="mx-1 h-px w-6 bg-line-strong sm:w-10" />}
          </li>
        );
      })}
    </ol>
  );
}
