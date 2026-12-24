import { m } from 'framer-motion';
import { Lock } from 'lucide-react';
import { Button, Card } from '@/components/ui';
import { formatMoney, plural } from '@/lib/format';

/**
 * Price breakdown + pay button. On desktop it sits in a sticky sidebar; on phones a compact
 * bar is pinned to the bottom of the screen so "Pay" is always one tap away.
 */
export function FareSummary({ lines, total, estimated, onPay, paying, disabled, payLabel }) {
  return (
    <>
      <Card className="hidden p-5 lg:block">
        <h2 className="font-semibold">Fare summary</h2>
        <dl className="mt-4 space-y-2.5 text-sm">
          {lines.map((line) => (
            <div key={line.label} className="flex justify-between gap-4">
              <dt className="text-ink-muted">{line.label}</dt>
              <dd className="tabular text-ink">{formatMoney(line.amount)}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
          <span className="font-semibold">Total</span>
          <m.span key={total} initial={{ opacity: 0.4, y: -2 }} animate={{ opacity: 1, y: 0 }} className="text-2xl font-semibold tabular">
            {formatMoney(total)}
          </m.span>
        </div>
        {estimated && <p className="mt-1 text-xs text-ink-muted">Waitlist fares are confirmed at payment.</p>}
        <Button size="lg" className="mt-5 w-full" onClick={onPay} loading={paying} disabled={disabled}>
          {payLabel}
        </Button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-muted">
          <Lock className="size-3" aria-hidden /> Secure payment by Razorpay
        </p>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur lg:hidden" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div>
            <p className="text-xl font-semibold tabular">{formatMoney(total)}</p>
            <p className="text-xs text-ink-muted">
              {plural(lines.length ? lines.reduce((n, l) => n + (l.count ?? 0), 0) : 0, 'passenger')}
              {estimated && ' · estimate'}
            </p>
          </div>
          <Button size="lg" onClick={onPay} loading={paying} disabled={disabled}>
            {payLabel}
          </Button>
        </div>
      </div>
    </>
  );
}
