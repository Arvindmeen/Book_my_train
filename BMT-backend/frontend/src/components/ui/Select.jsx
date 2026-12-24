import { forwardRef, useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { FieldMessage } from './Input';

/** Native <select> styled like Input: label, error, keyboard and mobile pickers for free. */
export const Select = forwardRef(function Select({ label, error, options, className, id, ...props }, ref) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const errorId = `${selectId}-error`;
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-ink-soft">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'h-12 w-full appearance-none rounded-xl border bg-surface pl-3.5 pr-10 text-[15px] text-ink outline-none transition-[border-color,box-shadow]',
            'focus:border-brand-500 focus:shadow-focus',
            error ? 'border-rose-400' : 'border-line',
          )}
          {...props}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" aria-hidden />
      </div>
      <FieldMessage id={errorId} error={error} />
    </div>
  );
});
