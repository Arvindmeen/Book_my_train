import { forwardRef } from 'react';
import { Slot } from './Slot';
import { Spinner } from './Spinner';
import { cn } from '@/lib/cn';

const VARIANTS = {
  primary:
    'bg-brand-600 text-white shadow-xs hover:bg-brand-700 active:bg-brand-800 dark:hover:bg-brand-500 dark:active:bg-brand-600',
  secondary:
    'bg-surface text-ink border border-line shadow-xs hover:bg-surface-subtle hover:border-line-strong active:bg-surface-muted',
  ghost: 'text-ink-soft hover:bg-surface-muted hover:text-ink active:bg-line',
  danger: 'bg-rose-600 text-white shadow-xs hover:bg-rose-700 active:bg-rose-800 dark:hover:bg-rose-500 dark:active:bg-rose-600',
  link: 'text-brand-700 hover:text-brand-800 underline-offset-4 hover:underline px-0 h-auto',
};

const SIZES = {
  sm: 'h-9 px-3 text-sm gap-1.5 rounded-lg',
  md: 'h-11 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-base gap-2 rounded-xl',
  icon: 'size-10 rounded-xl',
};

/**
 * The one button for the whole app.
 * `asChild` renders the styles onto a child element (e.g. a router <Link>).
 */
export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', loading = false, asChild = false, className, children, disabled, ...props },
  ref,
) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      ref={ref}
      className={cn(
        'relative inline-flex select-none items-center justify-center whitespace-nowrap font-medium',
        'transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98]',
        'disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        variant !== 'link' && SIZES[size],
        className,
      )}
      disabled={asChild ? undefined : disabled || loading}
      aria-busy={loading || undefined}
      {...(!asChild && { type: props.type ?? 'button' })}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Spinner className="absolute" label="Please wait" />}
          <span className={cn('inline-flex items-center gap-[inherit]', loading && 'invisible')}>{children}</span>
        </>
      )}
    </Comp>
  );
});
