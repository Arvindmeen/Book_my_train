import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const MAX = 4;

/** The last few routes a traveller searched, kept on this device for one-tap repeat searches. */
export const useRecentSearches = create(
  persist(
    (set) => ({
      items: [],
      add: ({ from, to }) =>
        set((state) => ({
          items: [{ from, to }, ...state.items.filter((i) => !(i.from.code === from.code && i.to.code === to.code))].slice(
            0,
            MAX,
          ),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: 'bmt_recent_searches', version: 1 },
  ),
);

/** Distinct stations from recent searches, for the empty state of the station picker. */
export function recentStations(items) {
  const seen = new Map();
  items.forEach(({ from, to }) => [from, to].forEach((s) => seen.has(s.code) || seen.set(s.code, s)));
  return [...seen.values()].slice(0, 5);
}
