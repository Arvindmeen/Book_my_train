import { useRef } from 'react';
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { m } from 'framer-motion';
import { BadgeCheck, MailCheck, ShieldCheck } from 'lucide-react';
import { Logo, ThemeSwitch } from '@/components/ui';
import { RouteFocus } from './routeFocus';

const POINTS = [
  { icon: BadgeCheck, title: 'Live seat availability', text: 'See real seats before you pay — no surprises.' },
  { icon: ShieldCheck, title: 'Secure payments', text: 'UPI, cards and net banking through Razorpay.' },
  { icon: MailCheck, title: 'Instant e-ticket', text: 'Your ticket lands in your inbox the moment it is confirmed.' },
];

function JourneyArt() {
  return (
    <svg viewBox="0 0 360 120" className="w-full" aria-hidden>
      <path
        id="journey"
        d="M20 90 C 110 90, 120 30, 200 30 S 300 70, 340 40"
        fill="none"
        stroke="rgb(255 255 255 / 0.25)"
        strokeWidth="2"
        strokeDasharray="4 8"
        strokeLinecap="round"
      />
      <m.path
        d="M20 90 C 110 90, 120 30, 200 30 S 300 70, 340 40"
        fill="none"
        stroke="#9DAEFC"
        strokeWidth="2.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.4, ease: 'easeInOut', repeat: Infinity, repeatType: 'loop', repeatDelay: 1.2 }}
      />
      <circle cx="20" cy="90" r="6" fill="#fff" />
      <circle cx="20" cy="90" r="11" fill="none" stroke="rgb(255 255 255 / 0.3)" />
      <circle cx="340" cy="40" r="6" fill="#9DAEFC" />
      <circle cx="340" cy="40" r="11" fill="none" stroke="rgb(157 174 252 / 0.4)" />
    </svg>
  );
}

export function AuthLayout() {
  const { pathname } = useLocation();
  const mainRef = useRef(null);
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="flex flex-col bg-surface px-5 py-6 sm:px-10">
        <header>
          <Link to="/" className="inline-block rounded-lg">
            <Logo />
          </Link>
        </header>
        <main ref={mainRef} tabIndex={-1} className="flex flex-1 items-center justify-center py-10 outline-none">
          <m.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="w-full max-w-[400px]"
          >
            <Outlet />
          </m.div>
        </main>
        <footer className="flex items-center justify-between gap-4 text-xs text-ink-faint">
          <span>© {new Date().getFullYear()} Book My Train</span>
          <ThemeSwitch />
        </footer>
      </div>

      <aside className="relative hidden overflow-hidden bg-brand-950 lg:flex lg:flex-col lg:justify-center lg:px-14">
        <div aria-hidden className="absolute -right-40 -top-40 size-[480px] rounded-full bg-brand-600/30 blur-3xl" />
        <div aria-hidden className="absolute -bottom-48 -left-24 size-[420px] rounded-full bg-brand-400/20 blur-3xl" />
        <div className="relative max-w-md space-y-10">
          <JourneyArt />
          <h2 className="text-balance text-3xl font-semibold leading-tight text-white">
            From search to seat in under a minute.
          </h2>
          <ul className="space-y-5">
            {POINTS.map(({ icon: Icon, title, text }, i) => (
              <m.li
                key={title}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.1, duration: 0.3 }}
                className="flex gap-4"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-[#C3CDFE]">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="font-medium text-white">{title}</p>
                  <p className="text-sm text-[rgb(195_205_254/0.8)]">{text}</p>
                </div>
              </m.li>
            ))}
          </ul>
        </div>
      </aside>
      <RouteFocus mainRef={mainRef} />
      <ScrollRestoration />
    </div>
  );
}
