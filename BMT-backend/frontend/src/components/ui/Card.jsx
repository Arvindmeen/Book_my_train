import { cn } from '@/lib/cn';

export function Card({ as: Comp = 'div', className, ...props }) {
  return <Comp className={cn('rounded-2xl border border-line bg-surface shadow-card', className)} {...props} />;
}
