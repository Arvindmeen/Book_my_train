import { forwardRef, useId, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/cn';

const controlBase = cn(
  'peer h-12 w-full rounded-xl border bg-surface px-3.5 text-[15px] text-ink placeholder:text-ink-faint',
  'transition-[border-color,box-shadow] duration-150 outline-none',
  'focus:border-brand-500 focus:shadow-focus',
  'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted',
);

/**
 * Text input with label, hint and error, wired up for screen readers.
 * Pass `icon` for a leading icon and `trailing` for an element on the right.
 */
export const Input = forwardRef(function Input(
  { label, hint, error, icon: Icon, trailing, className, inputClassName, id, ...props },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-ink-soft">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            controlBase,
            error ? 'border-rose-400 focus:border-rose-500 focus:shadow-[0_0_0_4px_rgb(244_63_94/0.15)]' : 'border-line',
            Icon && 'pl-10',
            trailing && 'pr-11',
            inputClassName,
          )}
          {...props}
        />
        {Icon && (
          <Icon
            aria-hidden
            className={cn(
              'pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 transition-colors',
              error ? 'text-rose-400' : 'text-ink-faint peer-focus:text-brand-500',
            )}
          />
        )}
        {trailing && <div className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</div>}
      </div>
      <FieldMessage id={errorId} error={error} />
      {hint && !error && (
        <p id={hintId} className="text-xs text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
});

export function FieldMessage({ id, error }) {
  return (
    <AnimatePresence initial={false}>
      {error && (
        <m.p
          id={id}
          role="alert"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.15 }}
          className="flex items-center gap-1.5 overflow-hidden text-xs font-medium text-rose-700"
        >
          <AlertCircle aria-hidden className="size-3.5 shrink-0" />
          {error}
        </m.p>
      )}
    </AnimatePresence>
  );
}

export const PasswordInput = forwardRef(function PasswordInput(props, ref) {
  const [visible, setVisible] = useState(false);
  const Toggle = visible ? EyeOff : Eye;
  return (
    <Input
      ref={ref}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="grid size-9 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-surface-muted hover:text-ink-soft"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          <Toggle className="size-[18px]" aria-hidden />
        </button>
      }
      {...props}
    />
  );
});
