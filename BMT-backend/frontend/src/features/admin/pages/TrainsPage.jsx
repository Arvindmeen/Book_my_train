import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, TrainFront } from 'lucide-react';
import { Alert, Badge, Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { useDebouncedValue } from '@/features/search/hooks';
import { trainTypeLabel } from '@/features/search/journey';
import { AdminHeader } from '../components/AdminLayout';
import { DataList, EmptyState } from '../components/DataList';
import { SearchBox } from '../components/SearchBox';
import { useAdminTrains } from '../hooks';
import { classSummary, runsOnLabel, trainRoute } from '../format';

const COLUMNS = [
  {
    key: 'train',
    header: 'Train',
    cell: (t) => (
      <span>
        <span className="font-semibold">{t.trainNumber}</span> {t.trainName}
      </span>
    ),
  },
  { key: 'type', header: 'Type', cell: (t) => trainTypeLabel(t.trainType) },
  { key: 'route', header: 'Route', cell: (t) => trainRoute(t) ?? <Badge tone="warning">No route</Badge> },
  { key: 'runs', header: 'Runs', cell: (t) => runsOnLabel(t.runningDays) },
  {
    key: 'classes',
    header: 'Classes',
    cell: (t) =>
      classSummary(t.seats)
        .map((c) => c.code)
        .join(' · ') || '—',
  },
];

export default function TrainsPage() {
  useDocumentTitle('Trains · Admin');
  const [search, setSearch] = useState('');
  const trains = useAdminTrains(useDebouncedValue(search.trim(), 250));
  const addButton = (
    <Button asChild>
      <Link to="/admin/trains/new">
        <Plus className="size-4" aria-hidden /> Add train
      </Link>
    </Button>
  );

  return (
    <>
      <AdminHeader title="Trains" description={trains.data ? `${trains.data.length} trains` : undefined} actions={addButton} />
      <SearchBox value={search} onChange={setSearch} placeholder="Number, name or station" label="Search trains" className="mb-4" />
      {trains.isError && <Alert tone="error" title="Couldn't load trains">{trains.error.message}</Alert>}
      <div className={cn('transition-opacity', trains.isPlaceholderData && 'opacity-60')}>
        <DataList
          caption="Trains"
          columns={COLUMNS}
          rows={trains.data}
          rowHref={(t) => `/admin/trains/${t.id}`}
          loading={trains.isLoading}
          empty={
            <EmptyState icon={TrainFront} title={search ? 'No matching trains' : 'No trains yet'} action={!search && addButton}>
              {!search && 'Add a train with its classes and route to make it bookable.'}
            </EmptyState>
          }
        />
      </div>
    </>
  );
}
