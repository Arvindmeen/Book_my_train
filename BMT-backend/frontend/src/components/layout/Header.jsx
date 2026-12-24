import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { m } from 'framer-motion';
import { LogOut, Menu as MenuIcon, ShieldCheck, Ticket, TicketCheck, TrainFront, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, Button, Logo, Menu, MenuItem, MenuLabel, MenuSeparator, Skeleton } from '@/components/ui';
import { useSession, useSignOut } from '@/features/auth/hooks';
import { cn } from '@/lib/cn';

const NAV = [
  { to: '/', label: 'Book tickets', icon: TrainFront, end: true },
  { to: '/pnr', label: 'PNR status', icon: TicketCheck },
  { to: '/trips', label: 'My trips', icon: Ticket },
];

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

function DesktopNav() {
  return (
    <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
      {NAV.map(({ to, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn(
              'relative rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive ? 'text-ink' : 'text-ink-muted hover:text-ink',
            )
          }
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
    </nav>
  );
}

function AccountMenu({ user, isAdmin, onSignOut }) {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');
  return (
    <Menu
      trigger={(props) => (
        <button
          {...props}
          className="flex items-center gap-2 rounded-full p-0.5 pr-0.5 transition-colors hover:bg-surface-muted md:pr-3"
        >
          <Avatar src={user.profilePicture} name={fullName} className="size-8" />
          <span className="sr-only max-w-32 truncate text-sm font-medium text-ink md:not-sr-only">{user.firstName}</span>
          <span className="sr-only">, account menu</span>
        </button>
      )}
    >
      <MenuLabel>
        <p className="truncate text-sm font-medium text-ink">{fullName}</p>
        <p className="truncate text-xs text-ink-muted">{user.email}</p>
      </MenuLabel>
      <MenuSeparator />
      {/* On small screens the main nav lives in this menu. */}
      <div className="md:hidden">
        {NAV.filter(({ to }) => to !== '/trips').map(({ to, label, icon }) => (
          <MenuItem key={to} to={to} icon={icon}>
            {label}
          </MenuItem>
        ))}
      </div>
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

function GuestMobileMenu({ signInHref }) {
  return (
    <Menu
      trigger={(props) => (
        <Button {...props} variant="ghost" size="icon" aria-label="Open menu">
          <MenuIcon className="size-5" />
        </Button>
      )}
    >
      {NAV.map(({ to, label, icon }) => (
        <MenuItem key={to} to={to} icon={icon}>
          {label}
        </MenuItem>
      ))}
      <MenuSeparator />
      <MenuItem to={signInHref} icon={UserRound}>
        Sign in
      </MenuItem>
    </Menu>
  );
}

export function Header() {
  const scrolled = useScrolled();
  const { user, status, isAdmin } = useSession();
  const signOut = useSignOut();
  const navigate = useNavigate();
  const location = useLocation();

  const here = location.pathname + location.search;
  const signInHref = here === '/' ? '/signin' : `/signin?next=${encodeURIComponent(here)}`;

  const handleSignOut = () =>
    signOut.mutate(undefined, {
      onSettled: () => {
        toast.success("You're signed out");
        navigate('/', { replace: true });
      },
    });

  return (
    <header
      className={cn(
        'sticky top-0 z-40 print:hidden border-b bg-surface/80 backdrop-blur-lg transition-[border-color,box-shadow] duration-200',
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

        <div className="flex items-center gap-2">
          {status === 'loading' && <Skeleton className="size-8 rounded-full" />}

          {status === 'guest' && (
            <>
              <Button asChild variant="secondary" size="sm" className="hidden md:inline-flex">
                <Link to={signInHref}>Sign in</Link>
              </Button>
              <Button asChild size="sm" className="hidden md:inline-flex">
                <Link to="/signup">Create account</Link>
              </Button>
              <div className="md:hidden">
                <GuestMobileMenu signInHref={signInHref} />
              </div>
            </>
          )}

          {status === 'authenticated' && <AccountMenu user={user} isAdmin={isAdmin} onSignOut={handleSignOut} />}
        </div>
      </div>
    </header>
  );
}
