import { format } from 'date-fns';
import { RefreshCw } from 'lucide-react';
import { Alert, Button, Card, Skeleton } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { AdminHeader } from '../components/AdminLayout';
import { useSystemHealth } from '../hooks';

const TONE = {
  OPERATIONAL: { dot: 'bg-emerald-500', text: 'text-emerald-700', label: 'Operational' },
  DEGRADED: { dot: 'bg-amber-500', text: 'text-amber-700', label: 'Degraded' },
  DOWN: { dot: 'bg-rose-500', text: 'text-rose-700', label: 'Down' },
};

export default function HealthPage() {
  useDocumentTitle('System health · Admin');
  const health = useSystemHealth();
  const services = health.data?.services ?? [];
  // Only Elasticsearch is really pinged by the gateway; the other infrastructure rows are static text.
  const search = health.data?.infrastructure?.find((i) => /elasticsearch/i.test(i.name));
  const down = services.filter((s) => s.status !== 'OPERATIONAL');

  return (
    <>
      <AdminHeader
        title="System health"
        description={health.data ? `Checked ${format(new Date(health.data.timestamp), 'HH:mm:ss')} · refreshes every 30 s` : 'Live status of every service'}
        actions={
          <Button variant="secondary" onClick={() => health.refetch()} loading={health.isFetching && !health.isLoading}>
            <RefreshCw className="size-4" aria-hidden /> Refresh
          </Button>
        }
      />

      {health.isError && <Alert tone="error" title="Couldn't reach the gateway">{health.error.message}</Alert>}
      {health.data && (
        <Alert tone={down.length ? 'error' : 'success'} className="mb-5">
          {down.length ? `${down.length} of ${services.length} services need attention: ${down.map((s) => s.name).join(', ')}.` : `All ${services.length} services are operational.`}
        </Alert>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {health.isLoading && [0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        {services.map((s) => {
          const tone = TONE[s.status] ?? TONE.DEGRADED;
          return (
            <Card key={s.name} className="p-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="truncate font-semibold">{s.name}</h2>
                <span className={cn('flex shrink-0 items-center gap-1.5 text-xs font-medium', tone.text)}>
                  <span className={cn('size-2 rounded-full', tone.dot, s.status === 'OPERATIONAL' && 'animate-pulse')} />
                  {tone.label}
                </span>
              </div>
              <p className="mt-2 text-sm text-ink-muted">
                Port {s.port} · <span className="tabular">{s.latency}</span>
              </p>
              {s.error && <p className="mt-1 truncate text-xs text-rose-700">{s.error}</p>}
            </Card>
          );
        })}
        {search && (
          <Card className="p-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="truncate font-semibold">Elasticsearch</h2>
              <span className={cn('flex items-center gap-1.5 text-xs font-medium', search.status === 'Healthy' ? 'text-emerald-700' : 'text-amber-700')}>
                <span className={cn('size-2 rounded-full', search.status === 'Healthy' ? 'bg-emerald-500' : 'bg-amber-500')} />
                {search.status}
              </span>
            </div>
            <p className="mt-2 text-sm text-ink-muted">Station and train search index</p>
          </Card>
        )}
      </div>
      {health.data && <p className="mt-5 text-xs text-ink-faint">PostgreSQL, Redis and Kafka are not checked by the gateway yet; a service that depends on them reports itself as down.</p>}
    </>
  );
}
