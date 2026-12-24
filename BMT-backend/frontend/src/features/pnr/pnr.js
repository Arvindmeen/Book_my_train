/** PNRs are 10 digits. Typing or pasting "PNR 401-234 5678" keeps just the digits. */
export const cleanPnr = (value) => value.replace(/\D/g, '').slice(0, 10);
export const isValidPnr = (value) => /^\d{10}$/.test(value);
