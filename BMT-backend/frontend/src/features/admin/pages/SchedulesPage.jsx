import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { addDays, format, isToday } from 'date-fns';
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Alert, Badge, Button, Dialog, Select } from '@/components/ui';
import { cn } from '@/lib/cn';
import { fromISODate, toISODate } from '@/lib/format';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { AdminHeader } from '../components/AdminLayout';
import { DataList, EmptyState } from '../components/DataList';
import { adminApi } from '../api';
import { useAdminMutation, useAdminSchedules, useAdminTrains } from '../hooks';
import { trainRoute } from '../format';

function DayPicker({ date, onChange }) {
  const day = fromISODate(date);
  return (
    <div className="flex items-center gap-2">
      <Button size="icon" variant="secondary" onClick={() => onChange(toISODate(addDays(day, -1)))} aria-label="Previous day">
        <ChevronLeft className="size-4" aria-hidden />
      </Button>
      <label className="relative flex h-10 min-w-[11rem] cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm font-medium focus-within:border-brand-500 focus-within:shadow-focus">
        <CalendarDays className="size-4 text-ink-faint" aria-hidden />
        {format(day, 'EEE, d MMM yyyy')}
        {isToday(day) && <span className="text-xs font-normal text-ink-muted">Today</span>}
        <input
          type="date"
          value={date}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          aria-label="Schedule date"
          className="absolute inset-0 cursor-pointer opacity-0"
          onClick={(e) => e.currentTarget.showPicker?.()}
        />
      </label>
      <Button size="icon" variant="secondary" onClick={() => onChange(toISODate(addDays(day, 1)))} aria-label="Next day">
        <ChevronRight className="size-4" aria-hidden />
      </Button>
      {!isToday(day) && (
        <Button size="sm" variant="ghost" onClick={() => onChange(toISODate(new Date()))}>
          Today
        </Button>
      )}
    </div>
  );
}

function CancelRun({ schedule, onClose }) {
  const cancel = useAdminMutation(adminApi.cancelSchedule, {
    success: `Run cancelled. Travellers are being refunded.`,
    invalidate: ['schedules'],
  });
  return (
    <Dialog
      open={Boolean(schedule)}
      onClose={() => !cancel.isPending && onClose()}
      title="Cancel this run?"
      description={schedule && `${schedule.train?.trainNumber} ${schedule.train?.trainName} on ${format(new Date(schedule.departureDate), 'EEE, d MMM yyyy')}.`}
    >
      <Alert tone="warning">Every booking on this run is cancelled and fully refunded, and travellers are e-mailed. This can&apos;t be undone.</Alert>
      {cancel.isError && <Alert tone="error" className="mt-3">{cancel.error.message}</Alert>}
      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose} disabled={cancel.isPending}>
          Keep running
        </Button>
        <Button variant="danger" loading={cancel.isPending} onClick={() => cancel.mutate(schedule.id, { onSuccess: onClose })}>
          Cancel run
        </Button>
      </div>
    </Dialog>
  );
}

function AddRun({ open, date, onClose }) {
  const trains = useAdminTrains('');
  const [trainId, setTrainId] = useState('');
  const [runDate, setRunDate] = useState(date);
  const create = useAdminMutation(adminApi.createSchedule, { success: 'Run added', invalidate: ['schedules'] });
  const routed = (trains.data ?? []).filter((t) => t.route);
  const close = () => {
    create.reset();
    onClose();
  };
  return (
    <Dialog open={open} onClose={close} title="Add a run" description="Schedules a train on one extra date. Trains are scheduled 30 days ahead automatically when their route is created.">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (trainId && runDate) create.mutate({ trainId, departureDate: runDate }, { onSuccess: close });
        }}
      >
        <Select
          label="Train"
          value={trainId}
          onChange={(e) => setTrainId(e.target.value)}
          options={[{ value: '', label: trains.isLoading ? 'Loading trains…' : 'Choose a train' }, ...routed.map((t) => ({ value: t.id, label: `${t.trainNumber} ${t.trainName}` }))]}
        />
        <div className="space-y-1.5">
          <label htmlFor="run-date" className="block text-sm font-medium text-ink-soft">
            Date
          </label>
          <input
            id="run-date"
            type="date"
            min={toISODate(new Date())}
            value={runDate}
            onChange={(e) => setRunDate(e.target.value)}
            className="h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-[15px] outline-none focus:border-brand-500 focus:shadow-focus"
          />
        </div>
        {create.isError && <Alert tone="error">{create.error.message}</Alert>}
        <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" loading={create.isPending} disabled={!trainId || !runDate}>
            Add run
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default function SchedulesPage() {
  useDocumentTitle('Schedules · Admin');
  const [params, setParams] = useSearchParams();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(params.get('date') ?? '') ? params.get('date') : toISODate(new Date());
  const schedules = useAdminSchedules(date);
  const [cancelling, setCancelling] = useState(null);
  const [adding, setAdding] = useState(false);
  const isPast = fromISODate(date) < fromISODate(toISODate(new Date()));

  const columns = [
    {
      key: 'train',
      header: 'Train',
      cell: (s) => (
        <span>
          <span className="font-semibold">{s.train?.trainNumber}</span> {s.train?.trainName}
        </span>
      ),
    },
    { key: 'route', header: 'Route', cell: (s) => trainRoute(s.train) ?? '—' },
    { key: 'departs', header: 'Departs', cell: (s) => s.train?.route?.routeStations?.[0]?.departureTime ?? '—' },
    {
      key: 'status',
      header: 'Status',
      aside: true,
      cell: (s) => <Badge tone={s.status === 'ACTIVE' ? 'success' : 'neutral'}>{s.status === 'ACTIVE' ? 'Running' : 'Cancelled'}</Badge>,
    },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      align: 'right',
      cell: (s) =>
        s.status === 'ACTIVE' && !isPast ? (
          <Button size="sm" variant="ghost" className="text-rose-700 hover:bg-rose-50 hover:text-rose-700" onClick={() => setCancelling(s)}>
            Cancel run
          </Button>
        ) : null,
    },
  ];

  return (
    <>
      <AdminHeader
        title="Schedules"
        description="Which trains run on a given day."
        actions={
          <Button onClick={() => setAdding(true)}>
            <Plus className="size-4" aria-hidden /> Add run
          </Button>
        }
      />
      <div className="mb-4">
        <DayPicker date={date} onChange={(d) => setParams({ date: d }, { replace: true })} />
      </div>
      {schedules.isError && <Alert tone="error" title="Couldn't load schedules">{schedules.error.message}</Alert>}
      <div className={cn('transition-opacity', schedules.isPlaceholderData && 'opacity-60')}>
        <DataList
          caption={`Trains on ${date}`}
          columns={columns}
          rows={schedules.data}
          loading={schedules.isLoading}
          empty={<EmptyState icon={CalendarDays} title="No trains on this day">Add a run, or pick another date.</EmptyState>}
        />
      </div>
      <CancelRun schedule={cancelling} onClose={() => setCancelling(null)} />
      <AddRun key={String(adding) + date} open={adding} date={date} onClose={() => setAdding(false)} />
    </>
  );
}
