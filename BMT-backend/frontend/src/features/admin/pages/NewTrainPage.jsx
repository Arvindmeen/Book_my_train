import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod/mini';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowLeft, Check, Plus, Trash2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Alert, Button, Card, Input, Select } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatMoney, plural } from '@/lib/format';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { CLASS_INFO, TRAIN_TYPE_LABELS } from '@/features/search/journey';
import { AdminHeader } from '../components/AdminLayout';
import { RouteEditor } from '../components/RouteEditor';
import { emptyStop, toRoutePayload, validateRoute } from '../routeStops';
import { adminApi } from '../api';
import { useStationOptions } from '../hooks';
import { DAY_NAMES } from '../format';
import { MAX_SEATS_PER_CLASS, SEAT_CLASSES, buildSeats, coachCount } from '../seatPlan';

const STEPS = ['Details', 'Classes & fares', 'Route'];

const detailsSchema = z.object({
  trainNumber: z.string().check(z.trim(), z.regex(/^\d{5}$/, 'Train numbers have 5 digits')),
  trainName: z.string().check(z.trim(), z.minLength(3, 'Enter the train name'), z.maxLength(60, 'That looks too long')),
  trainType: z.string(),
  runningDays: z.array(z.number()).check(z.minLength(1, 'Pick at least one day')),
});

function StepBar({ current }) {
  return (
    <ol className="mb-6 flex items-center gap-2 text-sm" aria-label="Steps">
      {STEPS.map((label, i) => (
        <li key={label} className="flex items-center gap-2" aria-current={i === current ? 'step' : undefined}>
          <span
            className={cn(
              'grid size-6 place-items-center rounded-full text-xs font-semibold',
              i < current && 'bg-brand-600 text-white',
              i === current && 'bg-brand-50 text-brand-700 ring-2 ring-brand-600',
              i > current && 'bg-surface-muted text-ink-faint',
            )}
          >
            {i < current ? <Check className="size-3.5" aria-hidden /> : i + 1}
          </span>
          <span className={cn('font-medium', i === current ? 'text-ink' : 'hidden text-ink-muted sm:inline')}>{label}</span>
          {i < STEPS.length - 1 && <span aria-hidden className="h-px w-6 bg-line-strong sm:w-10" />}
        </li>
      ))}
    </ol>
  );
}

function DayToggles({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Running days">
      {DAY_NAMES.map((name, day) => {
        const on = value.includes(day);
        return (
          <button
            key={name}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((d) => d !== day) : [...value, day].sort())}
            className={cn('h-9 w-12 rounded-lg border text-sm font-medium transition-colors', on ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-surface text-ink-soft hover:border-line-strong')}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}

function ClassRows({ rows, onChange, errors }) {
  const used = new Set(rows.map((r) => r.travelClass));
  const update = (i, patch) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const field = 'h-10 w-full rounded-lg border border-line bg-surface px-2.5 text-sm outline-none focus:border-brand-500 focus:shadow-focus';
  return (
    <div className="space-y-2">
      <div className="hidden grid-cols-[1fr_120px_140px_100px_40px] gap-2 px-1 text-xs font-medium text-ink-muted sm:grid">
        <span>Class</span>
        <span>Seats</span>
        <span>Fare (₹)</span>
        <span>Coaches</span>
        <span />
      </div>
      <AnimatePresence initial={false}>
        {rows.map((row, i) => (
          <m.div key={row.key} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl border border-line p-3 sm:border-0 sm:p-0">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_120px_140px_100px_40px] sm:items-center">
              <div className="col-span-2 sm:col-span-1">
                <label htmlFor={`cls-${i}`} className="sr-only">
                  Class
                </label>
                <select id={`cls-${i}`} value={row.travelClass} onChange={(e) => update(i, { travelClass: e.target.value })} className={field}>
                  {SEAT_CLASSES.filter((c) => c === row.travelClass || !used.has(c)).map((c) => (
                    <option key={c} value={c}>
                      {c} · {CLASS_INFO[c]?.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`seats-${i}`} className="mb-1 block text-xs text-ink-muted sm:sr-only">
                  Seats
                </label>
                <input id={`seats-${i}`} inputMode="numeric" value={row.seats} onChange={(e) => update(i, { seats: e.target.value.replace(/\D/g, '') })} className={cn(field, 'tabular')} />
              </div>
              <div>
                <label htmlFor={`fare-${i}`} className="mb-1 block text-xs text-ink-muted sm:sr-only">
                  Fare (₹)
                </label>
                <input id={`fare-${i}`} inputMode="numeric" value={row.fare} onChange={(e) => update(i, { fare: e.target.value.replace(/\D/g, '') })} className={cn(field, 'tabular')} />
              </div>
              <p className="text-sm text-ink-muted tabular">{Number(row.seats) > 0 ? plural(coachCount(row.travelClass, Number(row.seats)), 'coach', 'coaches') : '—'}</p>
              <button
                type="button"
                disabled={rows.length === 1}
                onClick={() => onChange(rows.filter((_, j) => j !== i))}
                className="grid size-9 place-items-center justify-self-end rounded-lg text-ink-faint hover:bg-rose-50 hover:text-rose-700 disabled:opacity-30"
                aria-label={`Remove ${row.travelClass}`}
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
            {errors[i] && <p className="mt-1.5 text-xs font-medium text-rose-700">{errors[i]}</p>}
          </m.div>
        ))}
      </AnimatePresence>
      {used.size < SEAT_CLASSES.length && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="border-dashed"
          onClick={() => onChange([...rows, { key: crypto.randomUUID(), travelClass: SEAT_CLASSES.find((c) => !used.has(c)), seats: '', fare: '' }])}
        >
          <Plus className="size-4" aria-hidden /> Add class
        </Button>
      )}
    </div>
  );
}

function validateClasses(rows) {
  const errors = {};
  rows.forEach((r, i) => {
    const seats = Number(r.seats);
    const fare = Number(r.fare);
    if (!seats || seats < 1) errors[i] = 'Enter the number of seats';
    else if (seats > MAX_SEATS_PER_CLASS) errors[i] = `At most ${MAX_SEATS_PER_CLASS} seats per class`;
    else if (!fare || fare < 1) errors[i] = 'Enter the fare';
  });
  return errors;
}

export default function NewTrainPage() {
  useDocumentTitle('Add train · Admin');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const details = useForm({
    resolver: zodResolver(detailsSchema),
    defaultValues: { trainNumber: '', trainName: '', trainType: 'EXPRESS', runningDays: [0, 1, 2, 3, 4, 5, 6] },
  });
  const [classes, setClasses] = useState([{ key: 'c1', travelClass: '3A', seats: '64', fare: '' }]);
  const [classErrors, setClassErrors] = useState({});
  const [stops, setStops] = useState([
    { ...emptyStop(), key: 's1' },
    { ...emptyStop(), key: 's2' },
  ]);
  const [routeErrors, setRouteErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const { stations } = useStationOptions();
  const runningDays = useWatch({ control: details.control, name: 'runningDays' });
  const e = details.formState.errors;

  const next = async () => {
    if (step === 0 && !(await details.trigger())) return;
    if (step === 1) {
      const errs = validateClasses(classes);
      setClassErrors(errs);
      if (Object.keys(errs).length) return;
    }
    setStep((s) => s + 1);
  };

  const save = async () => {
    const errs = validateRoute(stops);
    setRouteErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    setSaveError(null);
    const values = details.getValues();
    let train;
    try {
      train = await adminApi.createTrain({
        trainNumber: values.trainNumber.trim(),
        trainName: values.trainName.trim(),
        trainType: values.trainType,
        runningDays: values.runningDays,
        runsOn: values.runningDays.length === 7 ? 'Daily Service' : values.runningDays.map((d) => DAY_NAMES[d]).join(', '),
        seats: buildSeats(classes.map((c) => ({ travelClass: c.travelClass, seats: Number(c.seats), fare: Number(c.fare) }))),
      });
    } catch (error) {
      setSaving(false);
      setSaveError(error.message);
      if (error.status === 409) {
        setStep(0);
        details.setError('trainNumber', { message: 'A train with this number already exists' });
      }
      return;
    }
    queryClient.invalidateQueries({ queryKey: ['admin', 'trains'] });
    try {
      await adminApi.createRoute({ trainId: train.id, stations: toRoutePayload(stops) });
      toast.success(`${train.trainNumber} ${train.trainName} added`, { description: 'Scheduled for the next 30 days on its running days.' });
    } catch (error) {
      // The train exists; its detail page lets the admin add the route again.
      toast.error('Train saved, but the route was not', { description: error.message });
    }
    queryClient.invalidateQueries({ queryKey: ['admin'] });
    navigate(`/admin/trains/${train.id}`, { replace: true });
  };

  const totalSeats = classes.reduce((n, c) => n + (Number(c.seats) || 0), 0);

  return (
    <div className="max-w-3xl">
      <Link to="/admin/trains" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Trains
      </Link>
      <AdminHeader title="Add train" />
      <StepBar current={step} />

      <Card className="p-5 sm:p-6">
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.16 }}>
            {step === 0 && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
                  <Input label="Train number" inputMode="numeric" maxLength={5} placeholder="12951" error={e.trainNumber?.message} {...details.register('trainNumber')} />
                  <Input label="Train name" placeholder="Mumbai Rajdhani" error={e.trainName?.message} {...details.register('trainName')} />
                </div>
                <Select label="Type" options={Object.entries(TRAIN_TYPE_LABELS).map(([value, label]) => ({ value, label }))} {...details.register('trainType')} />
                <div className="space-y-1.5">
                  <span className="block text-sm font-medium text-ink-soft">Runs on</span>
                  <DayToggles value={runningDays} onChange={(days) => details.setValue('runningDays', days, { shouldValidate: true })} />
                  {e.runningDays && <p className="text-xs font-medium text-rose-700">{e.runningDays.message}</p>}
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <p className="mb-4 text-sm text-ink-muted">Seats are numbered and split into coaches automatically, with berths in each class&apos;s usual layout.</p>
                <ClassRows rows={classes} onChange={setClasses} errors={classErrors} />
                <p className="mt-4 text-sm text-ink-muted">
                  {totalSeats} seats in total
                  {classes.some((c) => Number(c.fare)) &&
                    ` · fares from ${formatMoney(Math.min(...classes.map((c) => Number(c.fare)).filter(Boolean)))}`}
                </p>
              </div>
            )}

            {step === 2 && (
              <div>
                <p className="mb-4 text-sm text-ink-muted">
                  Stops in order, from origin to destination. Saving schedules the train for the next 30 days on its running days.
                </p>
                <RouteEditor stops={stops} onChange={setStops} stations={stations} errors={routeErrors} />
              </div>
            )}
          </m.div>
        </AnimatePresence>

        {saveError && <Alert tone="error" className="mt-5">{saveError}</Alert>}

        <div className="mt-6 flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-between">
          <Button variant="ghost" onClick={() => (step === 0 ? navigate('/admin/trains') : setStep(step - 1))} disabled={saving}>
            {step === 0 ? 'Cancel' : 'Back'}
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={next}>Continue</Button>
          ) : (
            <Button onClick={save} loading={saving}>
              Save train
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
