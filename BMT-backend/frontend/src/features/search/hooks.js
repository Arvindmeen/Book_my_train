import { useEffect, useRef, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { searchApi } from './api';
import { describeJourney } from './journey';

export function useDebouncedValue(value, delay = 200) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function useStationSuggestions(query) {
  const q = useDebouncedValue(query.trim(), 180);
  return useQuery({
    queryKey: ['stations', q.toLowerCase()],
    queryFn: ({ signal }) => searchApi.stations(q, { signal }),
    enabled: q.length >= 2,
    staleTime: 10 * 60_000,
    placeholderData: keepPreviousData,
  });
}

export function useTrainSearch({ from, to, date }) {
  return useQuery({
    queryKey: ['trains', from, to, date],
    queryFn: ({ signal }) => searchApi.trains({ from, to, date }, { signal }),
    enabled: Boolean(from && to && date),
    staleTime: 60_000,
    select: (data) => ({
      ...data,
      trains: (data?.trains ?? []).map((train) => ({ ...train, journey: describeJourney(train) })),
    }),
  });
}

/** Seat availability & fares for one schedule. Fetched only once its card scrolls into view. */
export function useAvailability(scheduleId, enabled) {
  return useQuery({
    queryKey: ['availability', scheduleId],
    queryFn: ({ signal }) => searchApi.availability(scheduleId, { signal }),
    enabled: Boolean(scheduleId) && enabled,
    staleTime: 30_000,
  });
}

/** True once the element has been on screen (stays true). */
export function useSeen(options = { rootMargin: '200px' }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (seen || !ref.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), options);
    observer.observe(ref.current);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen]);
  return [ref, seen];
}
