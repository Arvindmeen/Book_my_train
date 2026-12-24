import { Link } from 'react-router-dom';
import { Logo, ThemeSwitch } from '@/components/ui';

const LINKS = [
  { to: '/', label: 'Book tickets' },
  { to: '/pnr', label: 'PNR status' },
  { to: '/trips', label: 'My trips' },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface print:hidden">
      <div className="container flex flex-col gap-6 py-8 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Logo />
          <p className="text-sm text-ink-muted">Train tickets in a few taps.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {LINKS.map(({ to, label }) => (
            <Link key={to} to={to} className="text-ink-muted transition-colors hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="container flex items-center justify-between gap-4 py-3">
          <p className="text-xs text-ink-faint">© {new Date().getFullYear()} Book My Train</p>
          <ThemeSwitch />
        </div>
      </div>
    </footer>
  );
}
