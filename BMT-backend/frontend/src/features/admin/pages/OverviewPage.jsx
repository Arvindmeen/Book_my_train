import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Activity, ArrowRight, CalendarDays, CalendarX2, Plus, Ticket } from 'lucide-react';
import { Badge, Card, Skeleton } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatMoney, toISODate } from '@/lib/format';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { statusInfo } from '@/features/booking/status';
import { useSession } from '@/features/auth/hooks';
import { useAdminBookings, useAdminSchedules, useSystemHealth } from '../hooks';
import { routeLabel } from '../format';

const TINTS = {
  brand: 'bg-brand-50 text-brand-700',
  gold: 'bg-gold-50 text-gold-700',
  success: 'bg-emerald-50 text-emerald-700',
  danger: 'bg-rose-50 text-rose-700',
  neutral: 'bg-surface-muted text-ink-soft',
};

/** Bar colour per status tone, matching the status badges. */
const BAR = { success: 'bg-emerald-500', warning: 'bg-amber-500', danger: 'bg-rose-500', brand: 'bg-brand-500', neutral: 'bg-ink-faint/60' };

function greeting(date) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function Stat({ icon: Icon, label, value, hint, to, tone = 'brand', loading }) {
  const tint = TINTS[tone] ?? TINTS.brand;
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
  const cancelledToday = (schedules.data ?? []).length - running.length;
  const services = health.data?.services ?? [];
  const down = services.filter((s) => s.status !== 'OPERATIONAL');
  const { user } = useSession();
  const now = new Date();

  return (
    <>
      <h1 className="sr-only">Overview</h1>
      <section className="relative isolate mb-6 overflow-hidden rounded-2xl bg-brand-950 px-5 py-6 sm:px-7 sm:py-7">
        <span aria-hidden className="absolute -left-16 -top-24 -z-10 size-64 rounded-full bg-[#A82850]/50 blur-3xl" />
        <span aria-hidden className="absolute -bottom-24 right-10 -z-10 size-60 rounded-full bg-[#D7A548]/25 blur-3xl" />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-[#ECC66C]">{format(now, 'EEEE, d MMMM yyyy')}</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-white">
              {greeting(now)}
              {user?.firstName ? `, ${user.firstName}` : ''}
            </p>
            <p className="mt-1 text-sm text-[#F2DCE3]">Here is how the network looks today.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/admin/trains/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#ECC66C] px-3.5 py-2 text-sm font-semibold text-[#2E0A18] transition-colors hover:bg-[#F3D89B]"
            >
              <Plus className="size-4" aria-hidden /> Add a train
            </Link>
            <Link
              to="/admin/schedules"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3.5 py-2 text-sm font-medium text-white ring-1 ring-inset ring-white/15 transition-colors hover:bg-white/15"
            >
              <CalendarDays className="size-4" aria-hidden /> Schedules
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <Stat icon={Ticket} label="Total bookings" value={bookings.data?.pagination.total ?? '—'} to="/admin/bookings" loading={bookings.isLoading} />
        <Stat icon={CalendarDays} label="Trains running today" value={schedules.data ? running.length : '—'} tone="gold" to="/admin/schedules" loading={schedules.isLoading} />
        <Stat
          icon={CalendarX2}
          label="Cancelled today"
          value={schedules.data ? cancelledToday : '—'}
          tone={cancelledToday > 0 ? 'danger' : 'neutral'}
          to="/admin/schedules"
          loading={schedules.isLoading}
        />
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

        <div className="space-y-6">
          <StatusMix bookings={bookings.data?.bookings} loading={bookings.isLoading} />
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
      </div>
    </>
  );
}

/** Share of each status among the latest page of bookings, as one bar and a legend. */
function StatusMix({ bookings, loading }) {
  const list = bookings ?? [];
  const counts = new Map();
  list.forEach((b) => {
    const info = statusInfo(b.status);
    const entry = counts.get(info.label) ?? { label: info.label, tone: info.tone, count: 0 };
    entry.count += 1;
    counts.set(info.label, entry);
  });
  const rows = [...counts.values()].sort((a, b) => b.count - a.count);
  const value = list.reduce((sum, b) => sum + (b.status === 'CONFIRMED' ? Number(b.totalAmount) || 0 : 0), 0);

  return (
    <Card className="p-5">
      <h2 className="font-semibold">Recent bookings at a glance</h2>
      <p className="mt-0.5 text-xs text-ink-muted">The latest {list.length || ''} bookings by status</p>
      {loading ? (
        <Skeleton className="mt-4 h-24 w-full" />
      ) : list.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">No bookings yet.</p>
      ) : (
        <>
          <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-surface-muted" role="img" aria-label={rows.map((r) => `${r.label} ${r.count}`).join(', ')}>
            {rows.map((r) => (
              <span key={r.label} className={cn('h-full', BAR[r.tone] ?? BAR.neutral)} style={{ width: `${(r.count / list.length) * 100}%` }} />
            ))}
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {rows.map((r) => (
              <li key={r.label} className="flex items-center gap-2">
                <span aria-hidden className={cn('size-2 shrink-0 rounded-full', BAR[r.tone] ?? BAR.neutral)} />
                <span className="min-w-0 flex-1 truncate text-ink-soft">{r.label}</span>
                <span className="font-medium tabular">{r.count}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-line pt-3 text-sm text-ink-muted">
            Confirmed value <span className="float-right font-semibold text-ink tabular">{formatMoney(value)}</span>
          </p>
        </>
      )}
    </Card>
  );
}
