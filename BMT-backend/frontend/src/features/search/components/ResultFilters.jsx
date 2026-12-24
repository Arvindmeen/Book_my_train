import { cn } from '@/lib/cn';
import { CLASS_INFO, DEPARTURE_WINDOWS, SORTS, trainTypeLabel } from '../journey';

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors',
        active ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}

function Group({ label, children }) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-2">
      <span className="shrink-0 text-xs font-medium text-ink-faint">{label}</span>
      {children}
    </div>
  );
}

const toggle = (list, value) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

/** Sort + filter chips. Only shows options that exist in the current results. */
export function ResultFilters({ filters, onChange, availableClasses, availableTypes }) {
  const set = (patch) => onChange({ ...filters, ...patch });
  const active = filters.windows.length + filters.classes.length + filters.types.length > 0;

  return (
    <div className="-mx-4 flex items-center gap-5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:gap-y-3 sm:px-0">
      <Group label="Sort">
        <div className="flex rounded-full bg-surface-muted p-0.5">
          {SORTS.map((sort) => (
            <button
              key={sort.id}
              type="button"
              onClick={() => set({ sort: sort.id })}
              aria-pressed={filters.sort === sort.id}
              className={cn(
                'shrink-0 rounded-full px-3 py-1 text-sm font-medium transition-all',
                filters.sort === sort.id ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink',
              )}
            >
              {sort.label}
            </button>
          ))}
        </div>
      </Group>

      <Group label="Departs">
        {DEPARTURE_WINDOWS.map((w) => (
          <Chip key={w.id} active={filters.windows.includes(w.id)} onClick={() => set({ windows: toggle(filters.windows, w.id) })}>
            {w.label}
          </Chip>
        ))}
      </Group>

      {availableClasses.length > 1 && (
        <Group label="Class">
          {availableClasses.map((code) => (
            <Chip key={code} active={filters.classes.includes(code)} onClick={() => set({ classes: toggle(filters.classes, code) })}>
              <span title={CLASS_INFO[code]?.label}>{code}</span>
            </Chip>
          ))}
        </Group>
      )}

      {availableTypes.length > 1 && (
        <Group label="Type">
          {availableTypes.map((type) => (
            <Chip key={type} active={filters.types.includes(type)} onClick={() => set({ types: toggle(filters.types, type) })}>
              {trainTypeLabel(type)}
            </Chip>
          ))}
        </Group>
      )}

      {active && (
        <button
          type="button"
          onClick={() => set({ windows: [], classes: [], types: [] })}
          className="shrink-0 text-sm font-medium text-brand-700 hover:text-brand-800 hover:underline underline-offset-4"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
