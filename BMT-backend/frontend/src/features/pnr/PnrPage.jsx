import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { m } from 'framer-motion';
import { format } from 'date-fns';
import { ArrowRight, ClipboardCheck, RefreshCw, Search } from 'lucide-react';
import { Alert, Badge, Button, Card, Skeleton } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { CLASS_INFO } from '@/features/search/journey';
import { usePnrStatus } from '@/features/booking/hooks';
import { statusInfo } from '@/features/booking/status';
import { cleanPnr, isValidPnr } from './pnr';

/** "CNF (Confirmed)" / "WL #3 (3A) (Waitlist)" / "CAN (Cancelled)" → what to show for one passenger. */
function passengerStatus(p) {
  const raw = p.status ?? '';
  if (raw.startsWith('CNF')) return { tone: 'success', label: 'Confirmed', detail: `${p.coach} · ${String(p.seat).split(' ')[0]}`, berth: p.berth };
  if (raw.startsWith('WL')) return { tone: 'warning', label: 'Waitlist', detail: raw.match(/WL #\d+/)?.[0] ?? 'WL' };
  if (raw.startsWith('CAN')) return { tone: 'neutral', label: 'Cancelled', detail: '—' };
  return { tone: 'neutral', label: raw, detail: '—' };
}

function Result({ data, onRefresh, refreshing }) {
  const status = statusInfo(data.status);
  const chartPrepared = data.chartStatus === 'CHART PREPARED';
  return (
    <m.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-subtle/60 px-5 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">PNR</p>
            <p className="font-mono text-lg font-semibold tracking-wider">{data.pnr}</p>
          </div>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>

        <div className="space-y-5 p-5">
          <div>
            <p className="font-semibold">
              {data.trainName} <span className="font-medium text-ink-muted">#{data.trainNumber}</span>
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-ink-soft">
              {data.from} <ArrowRight className="size-3.5 text-ink-faint" aria-hidden /><span className="sr-only"> to </span> {data.to}
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              {format(new Date(data.departureDate), 'EEEE, d MMMM yyyy')} · {data.travelClass} {CLASS_INFO[data.travelClass]?.label}
            </p>
          </div>

          <p className={cn('inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium', chartPrepared ? 'bg-emerald-50 text-emerald-800' : 'bg-surface-muted text-ink-soft')}>
            <ClipboardCheck className="size-3.5" aria-hidden />
            {chartPrepared ? 'Chart prepared — seats are final' : 'Chart not prepared yet'}
          </p>

          <table className="w-full text-sm">
            <caption className="sr-only">Passenger status</caption>
            <thead>
              <tr className="text-left text-xs text-ink-muted">
                <th className="pb-2 font-medium">Passenger</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 text-right font-medium">Coach · Seat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.passengers.map((p, i) => {
                const s = passengerStatus(p);
                return (
                  <tr key={i}>
                    <td className="py-2.5 font-medium">Passenger {i + 1}</td>
                    <td className="py-2.5">
                      <Badge tone={s.tone}>{s.label}</Badge>
                    </td>
                    <td className="py-2.5 text-right">
                      <span className="font-semibold tabular">{s.detail}</span>
                      {s.berth && <span className="block text-xs capitalize text-ink-muted">{s.berth.replace('_', ' ').toLowerCase()}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <div className="mt-4 flex justify-center">
        <Button variant="ghost" size="sm" onClick={onRefresh} loading={refreshing}>
          <RefreshCw className="size-3.5" aria-hidden /> Refresh status
        </Button>
      </div>
    </m.div>
  );
}

export default function PnrPage() {
  useDocumentTitle('PNR status', {
    index: true,
    description: 'Check the PNR status of any Book My Train booking: confirmation, coach and berth, and waitlist position. No sign-in needed.',
  });
  const [params, setParams] = useSearchParams();
  const fromUrl = cleanPnr(params.get('pnr') ?? '');
  const query = isValidPnr(fromUrl) ? fromUrl : '';
  const [value, setValue] = useState(fromUrl);
  const [touched, setTouched] = useState(false);
  const pnr = usePnrStatus(query);

  // Back/forward changes the URL: show that PNR in the box.
  const [syncedFrom, setSyncedFrom] = useState(fromUrl);
  if (syncedFrom !== fromUrl) {
    setSyncedFrom(fromUrl);
    setValue(fromUrl);
  }

  const submit = (event) => {
    event.preventDefault();
    setTouched(true);
    if (!isValidPnr(value)) return;
    if (value === query) pnr.refetch();
    else setParams({ pnr: value });
  };
  const invalid = touched && !isValidPnr(value);

  return (
    <div className="container max-w-xl py-10 sm:py-14">
      <h1 className="text-2xl font-semibold sm:text-3xl">Check PNR status</h1>
      <p className="mt-1.5 text-ink-muted">Seat confirmation and waitlist position for any booking. No sign-in needed.</p>

      <form onSubmit={submit} noValidate className="mt-6 flex gap-2">
        <div className="flex-1">
          <label htmlFor="pnr" className="sr-only">
            PNR number
          </label>
          <input
            id="pnr"
            value={value}
            onChange={(e) => setValue(cleanPnr(e.target.value))}
            onBlur={() => value && setTouched(true)}
            placeholder="10-digit PNR"
            inputMode="numeric"
            autoComplete="off"
            autoFocus={!query}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? 'pnr-error' : undefined}
            className={cn(
              'h-12 w-full rounded-xl border bg-surface px-4 font-mono text-lg tracking-[0.15em] outline-none transition-[border-color,box-shadow] placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:text-ink-faint focus:border-brand-500 focus:shadow-focus',
              invalid ? 'border-rose-400' : 'border-line',
            )}
          />
          {invalid && (
            <p id="pnr-error" className="mt-1.5 text-sm text-rose-700">
              A PNR has 10 digits — you&apos;ve entered {value.length}.
            </p>
          )}
        </div>
        <Button type="submit" size="lg" className="h-12">
          <Search className="size-4" aria-hidden /> Check
        </Button>
      </form>

      <div className="mt-8" aria-live="polite">
        {pnr.isLoading && <Skeleton className="h-72 w-full rounded-2xl" />}
        {pnr.isError && (
          <Alert tone={pnr.error.status === 404 ? 'warning' : 'error'} title={pnr.error.status === 404 ? 'No booking with this PNR' : "We couldn't check this PNR"}>
            {pnr.error.status === 404 ? 'Check the number on your ticket or confirmation e-mail.' : pnr.error.message}
          </Alert>
        )}
        {pnr.data && <Result data={pnr.data} onRefresh={() => pnr.refetch()} refreshing={pnr.isRefetching} />}
      </div>
    </div>
  );
}
