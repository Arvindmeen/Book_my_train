import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronRight, LogOut, ShieldCheck, UserRound, X } from 'lucide-react';
import { Avatar, Button, Logo, ThemeSwitch } from '@/components/ui';
import { cn } from '@/lib/cn';

/**
 * Slide-in navigation for small screens, built on <dialog> like Dialog: the browser traps focus,
 * closes it on Escape, makes the page behind inert and returns focus to the menu button.
 */
export function MobileNav({ open, onClose, nav, help, user, isAdmin, signInHref, onSignOut }) {
  const ref = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Following a link closes the menu.
  useEffect(() => onClose(), [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const fullName = user ? [user.firstName, user.lastName].filter(Boolean).join(' ') : '';
  const row = 'flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-surface-muted';

  return (
    // Keyboard users close with Esc (handled by onCancel); the click handler only adds backdrop-click.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      aria-label="Menu"
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === ref.current && onClose()}
      className={cn(
        'fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-[min(22rem,88vw)] max-w-none bg-surface p-0 text-ink shadow-pop',
        'backdrop:bg-[rgb(11_18_32/0.5)] backdrop:backdrop-blur-[2px]',
        'open:motion-safe:animate-[sheet-in_0.25s_cubic-bezier(0.16,1,0.3,1)]',
      )}
    >
      {open && (
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-line px-4">
            <Logo />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="grid size-10 place-items-center rounded-xl text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            {user && (
              <div className="mb-4 flex items-center gap-3 rounded-2xl bg-surface-subtle p-3">
                <Avatar src={user.profilePicture} name={fullName} className="size-10" />
                <div className="min-w-0">
                  <p className="truncate font-medium">{fullName}</p>
                  <p className="truncate text-sm text-ink-muted">{user.email}</p>
                </div>
              </div>
            )}

            <nav aria-label="Main">
              <ul className="space-y-1">
                {[...nav, help].map(({ to, label, hint, icon: Icon, end }) => (
                  <li key={label}>
                    <NavLink
                      to={to}
                      end={end}
                      // The help link points at a section of the home page; it is never "current".
                      className={({ isActive }) => cn(row, isActive && to !== help.to && 'bg-brand-50 text-brand-700 hover:bg-brand-50')}
                      onClick={onClose}
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-muted text-ink-soft">
                        <Icon className="size-[18px]" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-medium">{label}</span>
                        <span className="block text-xs text-ink-muted">{hint}</span>
                      </span>
                      <ChevronRight className="size-4 text-ink-faint" aria-hidden />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            {user && (
              <ul className="mt-4 space-y-1 border-t border-line pt-4">
                <li>
                  <Link to="/account" className={row} onClick={onClose}>
                    <UserRound className="size-[18px] text-ink-muted" aria-hidden />
                    <span className="text-[15px] font-medium">Account</span>
                  </Link>
                </li>
                {isAdmin && (
                  <li>
                    <Link to="/admin" className={row} onClick={onClose}>
                      <ShieldCheck className="size-[18px] text-ink-muted" aria-hidden />
                      <span className="text-[15px] font-medium">Admin console</span>
                    </Link>
                  </li>
                )}
                <li>
                  <button type="button" onClick={onSignOut} className={cn(row, 'w-full text-rose-700')}>
                    <LogOut className="size-[18px]" aria-hidden />
                    <span className="text-[15px] font-medium">Sign out</span>
                  </button>
                </li>
              </ul>
            )}
          </div>

          <div className="space-y-4 border-t border-line p-4">
            {!user && (
              <div className="grid grid-cols-2 gap-2">
                <Button asChild variant="secondary">
                  <Link to={signInHref}>Sign in</Link>
                </Button>
                <Button asChild>
                  <Link to="/signup">Create account</Link>
                </Button>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-sm text-ink-muted">Appearance</span>
              <ThemeSwitch />
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
