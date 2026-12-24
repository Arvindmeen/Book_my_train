import { forwardRef, useEffect, useId, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { History, MapPin, SearchX } from 'lucide-react';
import { Spinner } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useStationSuggestions } from '../hooks';

/**
 * Station picker following the WAI-ARIA combobox pattern.
 * `value` is `{ code, name }` or null. Typing clears the selection until a suggestion is picked.
 */
export const StationField = forwardRef(function StationField(
  { label, value, onChange, onPicked, placeholder, recent = [], excludeCode, error, className },
  ref,
) {
  const id = useId();
  const listId = `${id}-list`;
  const [query, setQuery] = useState(value?.name ?? '');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  // Keep the text in sync when the value changes from outside (swap, recent search).
  useEffect(() => setQuery(value?.name ?? ''), [value?.code, value?.name]);

  const typing = query.trim().length >= 2 && query !== value?.name;
  const suggestions = useStationSuggestions(typing ? query : '');
  const options = (typing ? suggestions.data ?? [] : recent).filter((s) => s.code !== excludeCode);
  const showRecentHeader = !typing && options.length > 0;
  const loading = typing && suggestions.isFetching && !suggestions.data;

  useEffect(() => setActive(0), [query]);

  const pick = (station) => {
    onChange({ code: station.code, name: station.name });
    setQuery(station.name);
    setOpen(false);
    onPicked?.();
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === 'Enter' && open && options[active]) {
      event.preventDefault();
      pick(options[active]);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  const listVisible = open && (options.length > 0 || loading || (typing && suggestions.isFetched));

  return (
    // While focused, lift the field (and its dropdown) above neighbours such as the swap button.
    <div className={cn('relative focus-within:z-20', className)}>
      <label
        htmlFor={id}
        className={cn(
          'group flex h-full cursor-text flex-col justify-center rounded-xl border bg-surface py-1.5 pl-4 pr-14 transition-[border-color,box-shadow] lg:pr-4',
          'focus-within:border-brand-500 focus-within:shadow-focus',
          error ? 'border-rose-400' : 'border-line hover:border-line-strong',
        )}
      >
        <span className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
          {label}
          {value?.code && <span className="rounded bg-surface-muted px-1 font-semibold text-ink-soft">{value.code}</span>}
        </span>
        <span className="flex items-center gap-2">
          <input
            ref={ref}
            id={id}
            role="combobox"
            aria-expanded={listVisible}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={listVisible && options[active] ? `${listId}-${active}` : undefined}
            aria-invalid={error ? true : undefined}
            autoComplete="off"
            spellCheck={false}
            value={query}
            placeholder={placeholder}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              if (value) onChange(null);
            }}
            onFocus={(e) => {
              e.target.select();
              setOpen(true);
            }}
            onBlur={() => setOpen(false)}
            onKeyDown={onKeyDown}
            className="w-full min-w-0 truncate bg-transparent text-base font-semibold text-ink outline-none placeholder:font-normal placeholder:text-ink-faint focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </span>
      </label>
      {error && <p className="mt-1.5 text-xs font-medium text-rose-700">{error}</p>}

      <AnimatePresence>
        {listVisible && (
          <m.ul
            id={listId}
            role="listbox"
            aria-label={`${label} stations`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            // Keep focus in the input while clicking an option.
            onMouseDown={(e) => e.preventDefault()}
            className="absolute inset-x-0 top-full z-30 mt-2 max-h-80 min-w-[280px] overflow-auto rounded-xl border border-line bg-surface p-1.5 shadow-pop"
          >
            {showRecentHeader && (
              <li role="presentation" className="px-3 pb-1 pt-2 text-xs font-medium text-ink-faint">
                Recent
              </li>
            )}
            {loading && (
              <li role="presentation" className="flex items-center gap-2 px-3 py-3 text-sm text-ink-muted">
                <Spinner /> Searching stations…
              </li>
            )}
            {typing && !loading && options.length === 0 && (
              <li role="presentation" className="flex items-center gap-2 px-3 py-3 text-sm text-ink-muted">
                <SearchX className="size-4" aria-hidden /> No stations match “{query.trim()}”
              </li>
            )}
            {options.map((station, index) => {
              const Icon = typing ? MapPin : History;
              return (
                // Combobox pattern: the input owns the keyboard (arrows + Enter, aria-activedescendant).
                // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                <li
                  key={station.code}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === active}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => pick(station)}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
                    index === active ? 'bg-brand-50' : 'hover:bg-surface-subtle',
                  )}
                >
                  <Icon className="size-4 shrink-0 text-ink-faint" aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{station.name}</span>
                  <span className="shrink-0 text-xs font-semibold text-ink-muted">{station.code}</span>
                </li>
              );
            })}
          </m.ul>
        )}
      </AnimatePresence>
    </div>
  );
});
