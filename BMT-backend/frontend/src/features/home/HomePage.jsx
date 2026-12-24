import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { m } from 'framer-motion';
import { ArrowRight, BadgeCheck, MailCheck, ShieldCheck, TicketCheck } from 'lucide-react';
import { Button, Card } from '@/components/ui';
import { cleanPnr, isValidPnr } from '@/features/pnr/pnr';
import { useSession } from '@/features/auth/hooks';
import { SearchForm } from '@/features/search/components/SearchForm';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { prefetchWhenIdle } from '@/lib/prefetch';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, ease: 'easeOut', delay },
});

const PROMISES = [
  { icon: BadgeCheck, title: 'Real seats, live', text: 'Availability comes straight from the inventory, not an estimate.' },
  { icon: ShieldCheck, title: 'Safe payments', text: 'UPI, cards and net banking through Razorpay.' },
  { icon: MailCheck, title: 'Ticket in your inbox', text: 'Your e-ticket arrives the moment the booking is confirmed.' },
];

function PnrQuickCheck() {
  const navigate = useNavigate();
  const [pnr, setPnr] = useState('');
  const valid = isValidPnr(pnr);
  return (
    <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
      <div className="flex flex-1 items-center gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <TicketCheck className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-semibold">Already booked?</h2>
          <p className="text-sm text-ink-muted">Check your PNR status — no sign-in needed.</p>
        </div>
      </div>
      <form
        className="flex gap-2 sm:w-80"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) navigate(`/pnr?pnr=${pnr}`);
        }}
      >
        <label htmlFor="pnr-quick" className="sr-only">
          PNR number
        </label>
        <input
          id="pnr-quick"
          value={pnr}
          onChange={(e) => setPnr(cleanPnr(e.target.value))}
          placeholder="10-digit PNR"
          inputMode="numeric"
          autoComplete="off"
          className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3.5 text-[15px] tracking-wider tabular outline-none transition-[border-color,box-shadow] placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-faint focus:border-brand-500 focus:shadow-focus"
        />
        <Button type="submit" variant="secondary" disabled={!valid} aria-label="Check PNR status">
          <ArrowRight className="size-4" aria-hidden />
        </Button>
      </form>
    </Card>
  );
}

export default function HomePage() {
  useEffect(() => prefetchWhenIdle(() => import('@/features/search/SearchPage')), []);
  useDocumentTitle('Train tickets in a few taps', { index: true });
  const { user } = useSession();

  return (
    <>
      <section className="relative">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[480px] overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-brand-50 via-brand-50/40 to-transparent" />
          <div className="absolute -right-32 -top-32 size-[420px] rounded-full bg-brand-200/40 blur-3xl" />
        </div>
        <div className="container pb-12 pt-10 sm:pt-16">
          <m.p {...fadeUp()} className="text-sm font-medium text-brand-700">
            {user ? `Hi ${user.firstName}, where to next?` : 'Indian Railways tickets, simplified'}
          </m.p>
          <m.h1 {...fadeUp(0.05)} className="mt-2 max-w-2xl text-balance text-[34px] font-semibold leading-[1.1] sm:text-5xl">
            Book your train in a few taps.
          </m.h1>

          <m.div {...fadeUp(0.12)} className="mt-8">
            <Card className="p-4 sm:p-5">
              <SearchForm />
            </Card>
          </m.div>

          <m.div {...fadeUp(0.18)} className="mt-6">
            <PnrQuickCheck />
          </m.div>
        </div>
      </section>

      <section aria-label="Why Book My Train" className="container pb-16">
        <ul className="grid gap-4 sm:grid-cols-3">
          {PROMISES.map(({ icon: Icon, title, text }, i) => (
            <m.li
              key={title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: i * 0.08, duration: 0.3 }}
              className="flex gap-4 rounded-2xl p-2"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-brand-700 shadow-card">
                <Icon className="size-5" aria-hidden />
              </span>
              <div>
                <h3 className="font-medium">{title}</h3>
                <p className="mt-0.5 text-sm text-ink-muted">{text}</p>
              </div>
            </m.li>
          ))}
        </ul>
      </section>
    </>
  );
}
