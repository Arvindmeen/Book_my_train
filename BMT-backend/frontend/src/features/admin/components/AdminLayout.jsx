import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { m } from 'framer-motion';
import { Activity, CalendarDays, LayoutDashboard, MapPin, Ticket, TrainFront } from 'lucide-react';
import { cn } from '@/lib/cn';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/bookings', label: 'Bookings', icon: Ticket },
  { to: '/admin/schedules', label: 'Schedules', icon: CalendarDays },
  { to: '/admin/trains', label: 'Trains', icon: TrainFront },
  { to: '/admin/stations', label: 'Stations', icon: MapPin },
  { to: '/admin/health', label: 'System health', icon: Activity },
];

/**
 * Admin shell: a sidebar on desktop, a horizontally scrolling tab bar on phones and tablets.
 * Every admin screen renders into the outlet.
 */
export function AdminLayout() {
  const { pathname } = useLocation();
  return (
    <div className="container py-6 lg:grid lg:grid-cols-[200px_1fr] lg:gap-8 lg:py-8">
      <nav aria-label="Admin" className="-mx-4 mb-6 overflow-x-auto border-b border-line px-4 lg:mx-0 lg:mb-0 lg:overflow-visible lg:border-0 lg:px-0">
        <p className="mb-3 hidden px-3 text-xs font-semibold uppercase tracking-wider text-ink-faint lg:block">Admin console</p>
        <ul className="flex gap-1 lg:sticky lg:top-24 lg:flex-col">
          {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
            <li key={to} className="shrink-0">
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center gap-2.5 whitespace-nowrap px-3 py-2.5 text-sm font-medium transition-colors lg:rounded-lg lg:py-2',
                    isActive ? 'text-brand-700 lg:bg-brand-50' : 'text-ink-muted hover:text-ink lg:hover:bg-surface-muted',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="size-4" aria-hidden />
                    {label}
                    {isActive && <m.span layoutId="admin-tab" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-600 lg:hidden" />}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <m.div key={pathname.split('/')[2] ?? 'overview'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }} className="min-w-0">
        <Outlet />
      </m.div>
    </div>
  );
}

/** Page title row used by every admin screen. */
export function AdminHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  );
}
