import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Client-side navigation is silent for screen readers and leaves keyboard focus on a link that
 * may be gone. On every new page: move focus to the main region and announce the page title.
 * Query-only changes (filters, tabs, pagination) keep focus where it is.
 */
export function RouteFocus({ mainRef }) {
  const { pathname } = useLocation();
  const [announcement, setAnnouncement] = useState('');
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    mainRef.current?.focus({ preventScroll: true });
    // Wait a frame so the page's own useDocumentTitle has run.
    const id = requestAnimationFrame(() => setAnnouncement(document.title.split(' · ')[0]));
    return () => cancelAnimationFrame(id);
  }, [pathname, mainRef]);
  return (
    <p aria-live="polite" aria-atomic="true" className="sr-only">
      {announcement}
    </p>
  );
}
