import { useSearchParams } from 'react-router-dom';
import { format } from 'date-fns';
import { ChevronLeft, ChevronRight, Ticket } from 'lucide-react';
import { Alert, Badge, Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatMoney } from '@/lib/format';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { useDebouncedValue } from '@/features/search/hooks';
import { statusInfo } from '@/features/booking/status';
import { AdminHeader } from '../components/AdminLayout';
import { DataList, EmptyState } from '../components/DataList';
import { SearchBox } from '../components/SearchBox';
import { useAdminBookings } from '../hooks';
import { routeLabel } from '../format';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'WAITLISTED', label: 'Waitlisted' },
  { value: 'PAYMENT_PENDING', label: 'Awaiting payment' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'FAILED', label: 'Failed' },
];

const COLUMNS = [
  { key: 'pnr', header: 'PNR', cell: (b) => <span className="font-mono">{b.pnr}</span> },
  { key: 'route', header: 'Route', cell: (b) => routeLabel(b) ?? '—' },
  {
    key: 'train',
    header: 'Train',
    cell: (b) => (
      <span className="block max-w-[14rem] truncate">
        {b.trainNumber} {b.trainName}
      </span>
    ),
    hideOnMobile: true,
  },
  { key: 'date', header: 'Travel date', cell: (b) => format(new Date(b.departureDate), 'd MMM yyyy') },
  { key: 'class', header: 'Class', cell: (b) => `${b.travelClass} · ${b.passengers?.length ?? b.seatCount} pax` },
  { key: 'amount', header: 'Amount', cell: (b) => <span className="tabular">{formatMoney(b.totalAmount)}</span>, align: 'right' },
  { key: 'status', header: 'Status', aside: true, cell: (b) => <Badge tone={statusInfo(b.status).tone}>{statusInfo(b.status).label}</Badge> },
];

export default function BookingsPage() {
  useDocumentTitle('Bookings · Admin');
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const status = params.get('status') ?? '';
  const search = params.get('q') ?? '';
  const debounced = useDebouncedValue(search.trim(), 300);
  const bookings = useAdminBookings({ page, status, search: debounced });
  const pagination = bookings.data?.pagination;

  // Any filter change goes back to page 1; URL params keep the view shareable.
  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries({ page: undefined, ...changes }).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  return (
    <>
      <AdminHeader title="Bookings" description="Every booking across all travellers." />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchBox value={search} onChange={(q) => update({ q })} placeholder="PNR, train or passenger" label="Search bookings" />
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0" role="group" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={status === f.value}
              onClick={() => update({ status: f.value })}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1 text-sm font-medium transition-colors',
                status === f.value ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-surface text-ink-soft hover:border-line-strong',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {bookings.isError && <Alert tone="error" title="Couldn't load bookings">{bookings.error.message}</Alert>}

      <div className={cn('transition-opacity', bookings.isPlaceholderData && 'opacity-60')}>
        <DataList
          caption="Bookings"
          columns={COLUMNS}
          rows={bookings.data?.bookings}
          loading={bookings.isLoading}
          empty={
            <EmptyState icon={Ticket} title={search || status ? 'No matching bookings' : 'No bookings yet'}>
              {search || status ? 'Try a different search or filter.' : 'Bookings will appear here as travellers book.'}
            </EmptyState>
          }
        />
      </div>

      {pagination && pagination.totalPages > 1 && (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Pagination">
          <p className="text-ink-muted">
            Page {pagination.page} of {pagination.totalPages} · {pagination.total} bookings
          </p>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => update({ page: String(page - 1), q: search, status })}>
              <ChevronLeft className="size-4" aria-hidden /> Prev
            </Button>
            <Button size="sm" variant="secondary" disabled={page >= pagination.totalPages} onClick={() => update({ page: String(page + 1), q: search, status })}>
              Next <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </nav>
      )}
    </>
  );
}
