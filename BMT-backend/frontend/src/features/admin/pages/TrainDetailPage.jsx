import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Route as RouteIcon } from 'lucide-react';
import { Alert, Badge, Button, Card, Skeleton } from '@/components/ui';
import { formatMoney } from '@/lib/format';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { CLASS_INFO, trainTypeLabel } from '@/features/search/journey';
import { AdminHeader } from '../components/AdminLayout';
import { RouteEditor } from '../components/RouteEditor';
import { emptyStop, toRoutePayload, validateRoute } from '../routeStops';
import { adminApi } from '../api';
import { useAdminMutation, useAdminTrain, useStationOptions } from '../hooks';
import { classSummary, runsOnLabel } from '../format';

function RouteTimeline({ stops }) {
  return (
    <ol className="relative space-y-0">
      {stops.map((s, i) => {
        const first = i === 0;
        const last = i === stops.length - 1;
        return (
          <li key={s.id ?? s.sequenceNumber} className="relative grid grid-cols-[56px_20px_1fr_auto] items-start gap-3 pb-4 last:pb-0">
            <span className="pt-0.5 text-right text-sm font-semibold tabular">{first ? s.departureTime : s.arrivalTime}</span>
            <span className="relative flex justify-center pt-1.5">
              <span className={`relative z-10 size-2.5 rounded-full ${first || last ? 'bg-brand-600' : 'border-2 border-brand-300 bg-surface'}`} />
              {!last && <span className="absolute top-3 h-[calc(100%+4px)] w-px bg-line-strong" />}
            </span>
            <span className="min-w-0">
              <span className="font-medium">{s.station?.name}</span> <span className="text-sm text-ink-muted">{s.station?.code}</span>
              {!first && !last && s.departureTime && <span className="block text-xs text-ink-muted">Departs {s.departureTime}</span>}
            </span>
            <span className="pt-0.5 text-xs text-ink-muted tabular">{s.distanceFromOrigin} km</span>
          </li>
        );
      })}
    </ol>
  );
}

function AddRoute({ trainId }) {
  const { stations } = useStationOptions();
  const [stops, setStops] = useState([
    { ...emptyStop(), key: 'a' },
    { ...emptyStop(), key: 'b' },
  ]);
  const [errors, setErrors] = useState({});
  const create = useAdminMutation(adminApi.createRoute, {
    success: 'Route saved. Train scheduled for the next 30 days.',
    invalidate: ['train', 'trains', 'schedules'],
  });
  return (
    <div>
      <Alert tone="warning" className="mb-4">
        This train has no route yet, so travellers can&apos;t find or book it.
      </Alert>
      <RouteEditor stops={stops} onChange={setStops} stations={stations} errors={errors} />
      {create.isError && <Alert tone="error" className="mt-4">{create.error.message}</Alert>}
      <div className="mt-5 flex justify-end">
        <Button
          loading={create.isPending}
          onClick={() => {
            const errs = validateRoute(stops);
            setErrors(errs);
            if (!Object.keys(errs).length) create.mutate({ trainId, stations: toRoutePayload(stops) });
          }}
        >
          Save route
        </Button>
      </div>
    </div>
  );
}

export default function TrainDetailPage() {
  const { trainId } = useParams();
  const train = useAdminTrain(trainId);
  const t = train.data;
  useDocumentTitle(t ? `${t.trainNumber} · Admin` : 'Train · Admin');
  const stops = t?.route?.routeStations ?? [];

  return (
    <>
      <Link to="/admin/trains" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Trains
      </Link>
      {train.isLoading && <Skeleton className="h-64 w-full rounded-2xl" />}
      {train.isError && <Alert tone="error" title="Couldn't load this train">{train.error.message}</Alert>}
      {t && (
        <>
          <AdminHeader
            title={`${t.trainNumber} ${t.trainName}`}
            description={`${trainTypeLabel(t.trainType)} · Runs ${runsOnLabel(t.runningDays)} · ${t.totalSeats} seats`}
            actions={
              t.route && (
                <Button variant="secondary" asChild>
                  <Link to="/admin/schedules">Schedules</Link>
                </Button>
              )
            }
          />
          <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
            <Card className="p-5 sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 font-semibold">
                <RouteIcon className="size-4 text-ink-faint" aria-hidden /> Route
              </h2>
              {stops.length ? <RouteTimeline stops={stops} /> : <AddRoute trainId={t.id} />}
            </Card>
            <Card className="h-fit p-5 sm:p-6">
              <h2 className="mb-4 font-semibold">Classes</h2>
              <ul className="divide-y divide-line">
                {classSummary(t.seats).map((c) => (
                  <li key={c.code} className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
                    <span>
                      <Badge tone="brand">{c.code}</Badge> <span className="ml-1 text-ink-soft">{CLASS_INFO[c.code]?.label}</span>
                    </span>
                    <span className="text-right tabular">
                      {c.seats} seats
                      <span className="block text-xs text-ink-muted">from {formatMoney(c.fare)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
    </>
  );
}
