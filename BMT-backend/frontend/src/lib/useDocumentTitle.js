import { useEffect } from 'react';

const SUFFIX = 'Book My Train';

function setHeadTag(selector, create, value) {
  let el = document.head.querySelector(selector);
  const previous = el ? el.getAttribute(create.attr) : null;
  if (value == null) {
    el?.remove();
  } else {
    if (!el) {
      el = document.createElement(create.tag);
      Object.entries(create.base).forEach(([k, v]) => el.setAttribute(k, v));
      document.head.appendChild(el);
    }
    el.setAttribute(create.attr, value);
  }
  return () => {
    const current = document.head.querySelector(selector);
    if (previous == null) current?.remove();
    else if (current) current.setAttribute(create.attr, previous);
  };
}

/**
 * Page title plus the head tags search engines read.
 *
 * - `description`: replaces the default meta description while the page is shown.
 * - `index`: public pages worth finding in search pass `true` and get a canonical URL
 *   (path only, so `?date=` variants don't compete). Everything else is `noindex`:
 *   private screens, forms, and pages that only make sense with the user's own data.
 */
export function useDocumentTitle(title, { description, index = false } = {}) {
  useEffect(() => {
    if (!title) return undefined;
    const previous = document.title;
    document.title = title === SUFFIX ? title : `${title} · ${SUFFIX}`;
    return () => {
      document.title = previous;
    };
  }, [title]);

  useEffect(() => {
    if (!description) return undefined;
    return setHeadTag('meta[name="description"]', { tag: 'meta', attr: 'content', base: { name: 'description' } }, description);
  }, [description]);

  useEffect(() => {
    const undoRobots = setHeadTag(
      'meta[name="robots"]',
      { tag: 'meta', attr: 'content', base: { name: 'robots' } },
      index ? null : 'noindex',
    );
    const undoCanonical = setHeadTag(
      'link[rel="canonical"]',
      { tag: 'link', attr: 'href', base: { rel: 'canonical' } },
      index ? `${window.location.origin}${window.location.pathname}` : null,
    );
    return () => {
      undoRobots();
      undoCanonical();
    };
  }, [index]);
}
