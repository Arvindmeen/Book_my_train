import { m } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

const TONES = {
  info: { icon: Info, className: 'border-brand-200 bg-brand-50 text-brand-900' },
  success: { icon: CheckCircle2, className: 'border-emerald-200 bg-emerald-50 text-emerald-900' },
  warning: { icon: TriangleAlert, className: 'border-amber-200 bg-amber-50 text-amber-900' },
  error: { icon: AlertCircle, className: 'border-rose-200 bg-rose-50 text-rose-900' },
};

export function Alert({ tone = 'info', title, children, action, className }) {
  const { icon: Icon, className: toneClass } = TONES[tone];
  return (
    <m.div
      role={tone === 'error' ? 'alert' : 'status'}
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex gap-3 rounded-xl border px-4 py-3 text-sm', toneClass, className)}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1 space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="opacity-90">{children}</div>}
      </div>
      {action}
    </m.div>
  );
}
