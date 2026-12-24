import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Activity, ArrowRight, CalendarDays, Ticket } from 'lucide-react';
import { Badge, Card, Skeleton } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatMoney, toISODate } from '@/lib/format';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { statusInfo } from '@/features/booking/status';
import { AdminHeader } from '../components/AdminLayout';
import { useAdminBookings, useAdminSchedules, useSystemHealth } from '../hooks';
import { routeLabel } from '../format';

function Stat({ icon: Icon, label, value, hint, to, tone = 'brand', loading }) {
  const tint = tone === 'danger' ? 'bg-rose-50 text-rose-700' : tone === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-brand-50 text-brand-700';
  return (
    <Link
      to={to}
      className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-card sm:block sm:p-5"
    >
      <div className="flex shrink-0 items-center justify-between">
        <span className={cn('grid size-10 place-items-center rounded-xl sm:size-9', tint)}>
          <Icon className="size-4" aria-hidden />
        </span>
        <ArrowRight className="hidden size-4 text-ink-faint transition-transform group-hover:translate-x-0.5 sm:block" aria-hidden />
      </div>
      <div className="min-w-0 flex-1 sm:mt-4">
        <p className="text-sm text-ink-muted">{label}</p>
        {loading ? <Skeleton className="mt-1 h-7 w-16" /> : <p className="text-xl font-semibold tabular sm:mt-0.5 sm:text-2xl">{value}</p>}
        {hint && <p className="mt-0.5 truncate text-xs text-ink-muted">{hint}</p>}
      </div>
      <ArrowRight className="size-4 shrink-0 text-ink-faint sm:hidden" aria-hidden />
    </Link>
  );
}

export default function OverviewPage() {
  useDocumentTitle('Admin');
  const today = toISODate(new Date());
  const bookings = useAdminBookings({ page: 1 });
  const schedules = useAdminSchedules(today);
  const health = useSystemHealth();

  const running = (schedules.data ?? []).filter((s) => s.status === 'ACTIVE');
  const services = health.data?.services ?? [];
  const down = services.filter((s) => s.status !== 'OPERATIONAL');

  return (
    <>
      <AdminHeader title="Overview" description={format(new Date(), 'EEEE, d MMMM yyyy')} />

      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <Stat icon={Ticket} label="Total bookings" value={bookings.data?.pagination.total ?? '—'} to="/admin/bookings" loading={bookings.isLoading} />
        <Stat icon={CalendarDays} label="Trains running today" value={schedules.data ? running.length : '—'} to="/admin/schedules" loading={schedules.isLoading} />
        <Stat
          icon={Activity}
          label="Services up"
          value={health.data ? `${services.length - down.length} / ${services.length}` : '—'}
          hint={down.length ? `Down: ${down.map((s) => s.name).join(', ')}` : health.data ? 'All services operational' : undefined}
          tone={down.length ? 'danger' : 'success'}
          to="/admin/health"
          loading={health.isLoading}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_340px]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-semibold">Latest bookings</h2>
            <Link to="/admin/bookings" className="text-sm font-medium text-brand-700 hover:text-brand-800 hover:underline underline-offset-4">
              View all
            </Link>
          </div>
          {bookings.isLoading ? (
            <div className="space-y-3 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : (
            <ul className="divide-y divide-line">
              {(bookings.data?.bookings ?? []).slice(0, 6).map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{routeLabel(b) ?? b.trainName}</p>
                    <p className="truncate text-xs text-ink-muted">
                      PNR {b.pnr} · {b.trainName} · {format(new Date(b.departureDate), 'd MMM')}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-medium tabular">{formatMoney(b.totalAmount)}</p>
                    <Badge tone={statusInfo(b.status).tone} className="mt-0.5">
                      {statusInfo(b.status).label}
                    </Badge>
                  </div>
                </li>
              ))}
              {bookings.data?.bookings.length === 0 && <li className="px-5 py-8 text-center text-sm text-ink-muted">No bookings yet.</li>}
            </ul>
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-semibold">Departing today</h2>
            <Link to="/admin/schedules" className="text-sm font-medium text-brand-700 hover:text-brand-800 hover:underline underline-offset-4">
              Schedules
            </Link>
          </div>
          {schedules.isLoading ? (
            <div className="space-y-3 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
          ) : (
            <ul className="divide-y divide-line">
              {(schedules.data ?? []).slice(0, 8).map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <span className="min-w-0 truncate">
                    <span className="font-medium">{s.train?.trainNumber}</span> {s.train?.trainName}
                  </span>
                  <Badge tone={s.status === 'ACTIVE' ? 'success' : 'neutral'}>{s.status === 'ACTIVE' ? 'Running' : 'Cancelled'}</Badge>
                </li>
              ))}
              {schedules.data?.length === 0 && <li className="px-5 py-8 text-center text-sm text-ink-muted">No trains scheduled today.</li>}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
