import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod/mini';
import { MapPin, Plus } from 'lucide-react';
import { Alert, Button, Dialog, Input } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { useDebouncedValue } from '@/features/search/hooks';
import { AdminHeader } from '../components/AdminLayout';
import { DataList, EmptyState } from '../components/DataList';
import { SearchBox } from '../components/SearchBox';
import { adminApi } from '../api';
import { useAdminMutation, useAdminStations } from '../hooks';

const placeText = (message) => z.string().check(z.trim(), z.minLength(2, message), z.maxLength(60, 'That looks too long'));

const stationSchema = z.object({
  code: z.string().check(z.trim(), z.toUpperCase(), z.regex(/^[A-Z]{2,5}$/, '2–5 letters, e.g. NDLS')),
  name: placeText('Enter the station name'),
  city: placeText('Enter the city'),
  state: placeText('Enter the state'),
});

const COLUMNS = [
  { key: 'code', header: 'Code', cell: (s) => <span className="font-mono font-semibold">{s.code}</span> },
  { key: 'name', header: 'Station', cell: (s) => s.name },
  { key: 'city', header: 'City', cell: (s) => s.city },
  { key: 'state', header: 'State', cell: (s) => s.state ?? '—' },
];

function AddStation({ open, onClose }) {
  const { register, handleSubmit, formState, reset } = useForm({ resolver: zodResolver(stationSchema) });
  const create = useAdminMutation(adminApi.createStation, {
    success: (_d, v) => `${v.code} · ${v.name} added`,
    invalidate: ['stations'],
  });
  const close = () => {
    reset();
    create.reset();
    onClose();
  };
  const e = formState.errors;
  return (
    <Dialog open={open} onClose={close} title="Add station" description="It becomes searchable for travellers once a train's route includes it.">
      <form onSubmit={handleSubmit((v) => create.mutate(v, { onSuccess: close }))} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
          <Input label="Code" autoCapitalize="characters" maxLength={5} placeholder="NDLS" inputClassName="uppercase font-mono" error={e.code?.message} {...register('code')} />
          <Input label="Station name" placeholder="New Delhi" error={e.name?.message} {...register('name')} />
          <Input label="City" placeholder="Delhi" className="sm:col-span-1" error={e.city?.message} {...register('city')} />
          <Input label="State" placeholder="Delhi" error={e.state?.message} {...register('state')} />
        </div>
        {create.isError && <Alert tone="error">{create.error.message}</Alert>}
        <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" loading={create.isPending}>
            Add station
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default function StationsPage() {
  useDocumentTitle('Stations · Admin');
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const stations = useAdminStations(useDebouncedValue(search.trim(), 250));
  const total = stations.data?.pagination?.total;

  return (
    <>
      <AdminHeader
        title="Stations"
        description={total != null ? `${total} stations` : undefined}
        actions={
          <Button onClick={() => setAdding(true)}>
            <Plus className="size-4" aria-hidden /> Add station
          </Button>
        }
      />
      <SearchBox value={search} onChange={setSearch} placeholder="Name, code or city" label="Search stations" className="mb-4" />
      {stations.isError && <Alert tone="error" title="Couldn't load stations">{stations.error.message}</Alert>}
      <div className={cn('transition-opacity', stations.isPlaceholderData && 'opacity-60')}>
        <DataList
          caption="Stations"
          columns={COLUMNS}
          rows={stations.data?.data}
          loading={stations.isLoading}
          empty={<EmptyState icon={MapPin} title={search ? 'No matching stations' : 'No stations yet'} />}
        />
      </div>
      <AddStation open={adding} onClose={() => setAdding(false)} />
    </>
  );
}
