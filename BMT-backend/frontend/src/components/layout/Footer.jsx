import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Logo, ThemeSwitch } from '@/components/ui';

const COLUMNS = [
  {
    title: 'Travel',
    links: [
      { to: '/', label: 'Search trains' },
      { to: '/pnr', label: 'PNR status' },
      { to: '/#routes', label: 'Popular routes' },
      { to: '/#classes', label: 'Travel classes' },
    ],
  },
  {
    title: 'Your trips',
    links: [
      { to: '/trips', label: 'My trips' },
      { to: '/trips', label: 'Cancel a ticket' },
      { to: '/account', label: 'Account' },
    ],
  },
  {
    title: 'Help',
    links: [
      { to: '/#faq', label: 'FAQs' },
      { to: '/#faq', label: 'Refunds and cancellation' },
      { to: '/#faq', label: 'Waitlisted tickets' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface print:hidden">
      <div className="container grid gap-10 py-12 sm:grid-cols-3 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs space-y-4 sm:col-span-3 md:col-span-1">
          <Logo />
          <p className="text-sm leading-relaxed text-ink-muted">
            Search trains, compare live seats and fares, and book Indian Railways tickets in about a minute.
          </p>
          <p className="flex items-center gap-2 text-sm text-ink-muted">
            <ShieldCheck className="size-4 text-emerald-700" aria-hidden />
            Payments secured by Razorpay
          </p>
        </div>
        {COLUMNS.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2 className="text-sm font-semibold">{title}</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {links.map(({ to, label }) => (
                <li key={label}>
                  <Link to={to} className="text-ink-muted transition-colors hover:text-ink">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="container flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-muted">
            © {new Date().getFullYear()} Book My Train. An independent booking app, not affiliated with Indian Railways or IRCTC.
            <span className="mt-1 block">
              Photo:{' '}
              <a
                href="https://commons.wikimedia.org/wiki/File:22222_Rajdhani_Express.jpg"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2 hover:text-ink"
              >
                Rajdhani Express by Heyranjeet
              </a>
              , CC0, via Wikimedia Commons.
            </span>
          </p>
          <ThemeSwitch />
        </div>
      </div>
    </footer>
  );
}
