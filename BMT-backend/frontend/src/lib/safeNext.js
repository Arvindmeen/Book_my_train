/** Only allow same-site, path-only redirects (blocks `//evil.com` and absolute URLs). */
export function safeNext(value, fallback = '/') {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : fallback;
}
