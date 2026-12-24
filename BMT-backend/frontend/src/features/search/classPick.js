import { create } from 'zustand';

/**
 * A class chosen on the home page ("Search AC 3 Tier trains"). The hero search form sends it
 * with the next search, and the results page starts filtered to it. Not persisted.
 */
export const useClassPick = create((set) => ({
  code: null,
  pick: (code) => set({ code }),
  clear: () => set({ code: null }),
}));

/** A class code from a URL: short, upper-case letters and digits only (2S, SL, 3A, EC…). */
export const cleanClassCode = (value) => (value && /^[0-9A-Z]{1,3}$/i.test(value) ? value.toUpperCase() : null);
