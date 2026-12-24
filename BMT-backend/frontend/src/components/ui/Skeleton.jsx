import { cn } from '@/lib/cn';

export function Skeleton({ className }) {
  return (
    <div
      aria-hidden
      className={cn(
        'relative overflow-hidden rounded-lg bg-surface-muted',
        'before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer',
        'before:bg-gradient-to-r before:from-transparent before:via-white/60 dark:before:via-white/5 before:to-transparent',
        className,
      )}
    />
  );
}
