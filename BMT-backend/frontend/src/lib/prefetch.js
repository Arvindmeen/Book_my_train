/**
 * Downloads the code for the page a traveller most likely opens next, once the browser is idle,
 * so that tap doesn't wait on the network. Skipped when the user has asked to save data.
 * Returns a cleanup function for useEffect.
 */
export function prefetchWhenIdle(...loaders) {
  if (navigator.connection?.saveData) return undefined;
  const run = () => loaders.forEach((load) => load().catch(() => {}));
  if ('requestIdleCallback' in window) {
    const id = requestIdleCallback(run, { timeout: 4000 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(run, 2000);
  return () => clearTimeout(id);
}
