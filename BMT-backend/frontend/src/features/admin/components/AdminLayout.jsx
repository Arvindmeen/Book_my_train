import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { m } from 'framer-motion';
import { Activity, ArrowUpRight, CalendarDays, LayoutDashboard, MapPin, Plus, ShieldCheck, Ticket, TrainFront } from 'lucide-react';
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
 * Admin shell: a sidebar panel on desktop, a horizontally scrolling tab bar on phones and tablets.
 * Every admin screen renders into the outlet.
 */
export function AdminLayout() {
  const { pathname } = useLocation();
  return (
    <div className="container py-6 lg:grid lg:grid-cols-[232px_1fr] lg:items-start lg:gap-8 lg:py-8">
      <aside className="lg:sticky lg:top-24">
        {/* Desktop: console card above the nav */}
        <div className="relative mb-4 hidden overflow-hidden rounded-2xl bg-brand-950 p-4 text-white lg:block">
          <span aria-hidden className="absolute -right-10 -top-12 size-32 rounded-full bg-[#D7A548]/25 blur-2xl" />
          <p className="relative flex items-center gap-2 text-sm font-semibold text-white">
            <ShieldCheck className="size-4 text-[#ECC66C]" aria-hidden />
            Admin console
          </p>
          <p className="relative mt-1 text-xs text-[#F2DCE3]">Trains, schedules and bookings</p>
          <Link
            to="/admin/trains/new"
            className="relative mt-4 flex items-center justify-center gap-1.5 rounded-lg bg-[#ECC66C] px-3 py-2 text-sm font-semibold text-[#2E0A18] transition-colors hover:bg-[#F3D89B]"
          >
            <Plus className="size-4" aria-hidden /> Add a train
          </Link>
        </div>

        <nav aria-label="Admin" className="-mx-4 mb-6 overflow-x-auto border-b border-line px-4 [scrollbar-width:none] lg:mx-0 lg:mb-0 lg:overflow-visible lg:rounded-2xl lg:border lg:bg-surface lg:p-2 lg:shadow-xs">
          <ul className="flex gap-1 lg:flex-col">
            {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
              <li key={to} className="shrink-0">
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      'relative flex items-center gap-2.5 whitespace-nowrap px-3 py-2.5 text-sm font-medium transition-colors lg:rounded-xl lg:py-2.5',
                      isActive ? 'text-brand-700 lg:bg-brand-50' : 'text-ink-muted hover:text-ink lg:hover:bg-surface-muted',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={cn(
                          'grid size-7 place-items-center rounded-lg transition-colors max-lg:contents',
                          isActive ? 'bg-brand-600 text-white' : 'bg-surface-muted text-ink-soft',
                        )}
                      >
                        <Icon className="size-4" aria-hidden />
                      </span>
                      {label}
                      {isActive && (
                        <>
                          <m.span layoutId="admin-tab" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-600 lg:hidden" />
                          <span aria-hidden className="absolute right-3 hidden size-1.5 rounded-full bg-gold-500 lg:block" />
                        </>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
          <Link
            to="/"
            className="mt-1 hidden items-center gap-2.5 rounded-xl border-t border-line px-3 py-2.5 text-sm font-medium text-ink-muted hover:text-ink lg:flex"
          >
            <ArrowUpRight className="size-4" aria-hidden /> Back to the site
          </Link>
        </nav>
      </aside>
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
