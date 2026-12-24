import { forwardRef, useId, useRef } from 'react';
import { addDays, format } from 'date-fns';
import { CalendarDays } from 'lucide-react';
import { cn } from '@/lib/cn';
import { fromISODate, toISODate } from '@/lib/format';
import { MAX_DAYS_AHEAD, relativeDayLabel } from '../dates';

/** Journey date: a styled box over the native date picker (best picker on every phone). */
export const DateField = forwardRef(function DateField({ label = 'Date', value, onChange, className }, forwardedRef) {
  const id = useId();
  const inputRef = useRef(null);
  const date = fromISODate(value);
  const today = new Date();

  return (
    <div className={cn('relative', className)}>
      {/* The click opens the native picker; keyboard users reach the focusable date input directly. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <label
        htmlFor={id}
        className="flex h-full cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface px-4 py-1.5 transition-[border-color,box-shadow] hover:border-line-strong focus-within:border-brand-500 focus-within:shadow-focus"
        onClick={(e) => {
          e.preventDefault();
          inputRef.current?.showPicker?.();
          inputRef.current?.focus();
        }}
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-xs font-medium text-ink-muted">{label}</span>
          <span className="truncate text-base font-semibold text-ink">
            {format(date, 'EEE, d MMM')}
            <span className="ml-1.5 text-sm font-normal text-ink-muted">{relativeDayLabel(date)}</span>
          </span>
        </span>
        <CalendarDays className="size-5 shrink-0 text-ink-faint" aria-hidden />
      </label>
      <input
        ref={(el) => {
          inputRef.current = el;
          if (typeof forwardedRef === 'function') forwardedRef(el);
          else if (forwardedRef) forwardedRef.current = el;
        }}
        id={id}
        type="date"
        value={value}
        min={toISODate(today)}
        max={toISODate(addDays(today, MAX_DAYS_AHEAD))}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="pointer-events-none absolute inset-0 size-full opacity-0"
        tabIndex={0}
      />
    </div>
  );
});
