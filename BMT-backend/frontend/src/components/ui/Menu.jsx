import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';

const MenuContext = createContext(null);

/**
 * Accessible dropdown menu: click or Enter to open, arrow keys to move,
 * Escape / outside click to close, focus returns to the trigger.
 */
export function Menu({ trigger, children, align = 'end', className }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const menuId = useId();

  const close = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    requestAnimationFrame(() =>
      [...(listRef.current?.querySelectorAll('[role="menuitem"]') ?? [])].find((el) => el.offsetParent !== null)?.focus(),
    );
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const onKeyDown = (event) => {
    // Skip items hidden at this breakpoint.
    const items = [...(listRef.current?.querySelectorAll('[role="menuitem"]') ?? [])].filter((el) => el.offsetParent !== null);
    const index = items.indexOf(document.activeElement);
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      items[(index + 1) % items.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      items[(index - 1 + items.length) % items.length]?.focus();
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <MenuContext.Provider value={{ close }}>
      {/* Arrow-key handling for the open menu, delegated from the focused menu item. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div ref={rootRef} className="relative" onKeyDown={open ? onKeyDown : undefined}>
        {trigger({
          ref: triggerRef,
          onClick: () => setOpen((v) => !v),
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          'aria-controls': open ? menuId : undefined,
        })}
        <AnimatePresence>
          {open && (
            <m.div
              ref={listRef}
              id={menuId}
              role="menu"
              initial={{ opacity: 0, scale: 0.96, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -4 }}
              transition={{ duration: 0.14, ease: 'easeOut' }}
              className={cn(
                'absolute top-full z-50 mt-2 min-w-56 rounded-xl border border-line bg-surface p-1.5 shadow-pop',
                align === 'end' ? 'right-0 origin-top-right' : 'left-0 origin-top-left',
                className,
              )}
            >
              {children}
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </MenuContext.Provider>
  );
}

const itemClass =
  'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-ink-soft outline-none transition-colors hover:bg-surface-subtle hover:text-ink focus-visible:bg-surface-subtle focus-visible:text-ink focus-visible:ring-0 focus-visible:ring-offset-0';

export function MenuItem({ to, onSelect, icon: Icon, children, tone }) {
  const { close } = useContext(MenuContext);
  const className = cn(itemClass, tone === 'danger' && 'text-rose-700 hover:text-rose-700 focus-visible:text-rose-700');
  const content = (
    <>
      {Icon && <Icon aria-hidden className="size-4 opacity-70" />}
      {children}
    </>
  );

  if (to) {
    return (
      <Link role="menuitem" tabIndex={-1} to={to} className={className} onClick={() => close(false)}>
        {content}
      </Link>
    );
  }
  return (
    <button
      role="menuitem"
      tabIndex={-1}
      type="button"
      className={className}
      onClick={() => {
        close(false);
        onSelect?.();
      }}
    >
      {content}
    </button>
  );
}

export function MenuSeparator() {
  return <div role="separator" className="my-1.5 h-px bg-line" />;
}

export function MenuLabel({ children }) {
  return <div className="px-2.5 py-2">{children}</div>;
}
