import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { m } from 'framer-motion';
import { CircleHelp, LogOut, Menu as MenuIcon, Moon, ShieldCheck, Sun, Ticket, TicketCheck, TrainFront, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, Button, Logo, Menu, MenuItem, MenuLabel, MenuSeparator, Skeleton } from '@/components/ui';
import { useSession, useSignOut } from '@/features/auth/hooks';
import { setThemePreference, useTheme } from '@/lib/theme';
import { cn } from '@/lib/cn';
import { MobileNav } from './MobileNav';

const NAV = [
  { to: '/', label: 'Book tickets', hint: 'Search trains and fares', icon: TrainFront, end: true },
  { to: '/pnr', label: 'PNR status', hint: 'Seat and waitlist status', icon: TicketCheck },
  { to: '/trips', label: 'My trips', hint: 'Tickets and cancellations', icon: Ticket },
];
// A section of the home page, so it is a plain link that is never marked as the current page.
const HELP = { to: '/#faq', label: 'Help', hint: 'Refunds, waitlist and FAQs', icon: CircleHelp };

function useScrolled(threshold = 4) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);
  return scrolled;
}

const navLinkClass = 'relative rounded-lg px-3 py-2 text-sm font-medium transition-colors';

function DesktopNav() {
  return (
    <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
      {NAV.map(({ to, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => cn(navLinkClass, isActive ? 'text-ink' : 'text-ink-muted hover:text-ink')}
        >
          {({ isActive }) => (
            <>
              {label}
              {isActive && (
                <m.span
                  layoutId="nav-active"
                  className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-brand-600"
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                />
              )}
            </>
          )}
        </NavLink>
      ))}
      <Link to={HELP.to} className={cn(navLinkClass, 'text-ink-muted hover:text-ink')}>
        {HELP.label}
      </Link>
    </nav>
  );
}

/** One tap between light and dark. The footer switch also offers "follow the system". */
function ThemeToggle() {
  const { theme } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <Button variant="ghost" size="icon" onClick={() => setThemePreference(next)} aria-label={`Switch to ${next} theme`}>
      {theme === 'dark' ? <Sun className="size-[18px]" aria-hidden /> : <Moon className="size-[18px]" aria-hidden />}
    </Button>
  );
}

function AccountMenu({ user, isAdmin, onSignOut }) {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');
  return (
    <Menu
      trigger={(props) => (
        <button {...props} className="flex items-center gap-2 rounded-full p-0.5 pr-3 transition-colors hover:bg-surface-muted">
          <Avatar src={user.profilePicture} name={fullName} className="size-8" />
          <span className="max-w-32 truncate text-sm font-medium text-ink">{user.firstName}</span>
          <span className="sr-only">, account menu</span>
        </button>
      )}
    >
      <MenuLabel>
        <p className="truncate text-sm font-medium text-ink">{fullName}</p>
        <p className="truncate text-xs text-ink-muted">{user.email}</p>
      </MenuLabel>
      <MenuSeparator />
      <MenuItem to="/trips" icon={Ticket}>
        My trips
      </MenuItem>
      <MenuItem to="/account" icon={UserRound}>
        Account
      </MenuItem>
      {isAdmin && (
        <MenuItem to="/admin" icon={ShieldCheck}>
          Admin console
        </MenuItem>
      )}
      <MenuSeparator />
      <MenuItem icon={LogOut} tone="danger" onSelect={onSignOut}>
        Sign out
      </MenuItem>
    </Menu>
  );
}

export function Header() {
  const scrolled = useScrolled();
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, status, isAdmin } = useSession();
  const signOut = useSignOut();
  const navigate = useNavigate();
  const location = useLocation();

  const here = location.pathname + location.search;
  const signInHref = here === '/' ? '/signin' : `/signin?next=${encodeURIComponent(here)}`;

  const handleSignOut = () => {
    setMenuOpen(false);
    signOut.mutate(undefined, {
      onSettled: () => {
        toast.success("You're signed out");
        navigate('/', { replace: true });
      },
    });
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b bg-surface/85 backdrop-blur-lg transition-[border-color,box-shadow] duration-200 print:hidden',
        scrolled ? 'border-line shadow-xs' : 'border-transparent',
      )}
    >
      <div className="container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="rounded-lg">
            <Logo />
          </Link>
          <DesktopNav />
        </div>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />

          {status === 'loading' && <Skeleton className="size-8 rounded-full" />}

          {status === 'guest' && (
            <div className="hidden items-center gap-2 pl-1 md:flex">
              <Button asChild variant="secondary" size="sm">
                <Link to={signInHref}>Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/signup">Create account</Link>
              </Button>
            </div>
          )}

          {status === 'authenticated' && (
            <div className="hidden md:block">
              <AccountMenu user={user} isAdmin={isAdmin} onSignOut={handleSignOut} />
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <MenuIcon className="size-5" aria-hidden />
          </Button>
        </div>
      </div>

      <MobileNav
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        nav={NAV}
        help={HELP}
        user={status === 'authenticated' ? user : null}
        isAdmin={isAdmin}
        signInHref={signInHref}
        onSignOut={handleSignOut}
      />
    </header>
  );
}
