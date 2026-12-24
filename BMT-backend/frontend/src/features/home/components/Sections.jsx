import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { addDays, format, nextSaturday } from 'date-fns';
import { AnimatePresence, m } from 'framer-motion';
import { Armchair, ArrowRight, ArrowUpRight, BedDouble, Check, ChevronDown, Search, TicketCheck } from 'lucide-react';
import { Button, Card } from '@/components/ui';
import { cn } from '@/lib/cn';
import { toISODate } from '@/lib/format';
import { cleanPnr, isValidPnr } from '@/features/pnr/pnr';
import { searchUrl } from '@/features/search/dates';
import { useClassPick } from '@/features/search/classPick';
import { ADMIN_LINK, CLASSES, FAQS, MEMBER_PERKS, POPULAR_ROUTES, QUICK_LINKS, STEPS } from '../content';

/** Fades a block in once as it scrolls into view. Reduced motion is handled by MotionConfig. */
const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.4, ease: 'easeOut', delay },
});

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Brings the hero search card into view and puts the cursor in its first field. */
function goToSearch() {
  const card = document.getElementById('search');
  if (!card) return;
  card.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  setTimeout(() => card.querySelector('input')?.focus({ preventScroll: true }), prefersReducedMotion() ? 0 : 450);
}

function SectionHeading({ id, eyebrow, title, text, className }) {
  return (
    <div className={cn('max-w-2xl', className)}>
      <p className="flex items-center gap-2 text-sm font-semibold text-brand-700">
        <span aria-hidden className="h-px w-6 bg-gold-500" />
        {eyebrow}
      </p>
      <h2 id={id} className="mt-2 text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
      </h2>
      {text && <p className="mt-3 text-ink-muted">{text}</p>}
    </div>
  );
}

/* ── Quick actions: PNR check + shortcuts (signed in) or account perks (guest) ─── */

function PnrQuickCheck() {
  const navigate = useNavigate();
  const [pnr, setPnr] = useState('');
  const valid = isValidPnr(pnr);
  return (
    <Card className="flex h-full flex-col justify-between gap-4 p-5">
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <TicketCheck className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-semibold">Check PNR status</h2>
          <p className="text-sm text-ink-muted">Seat and waitlist position, no sign-in needed.</p>
        </div>
      </div>
      <form
        className="flex gap-2"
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
          className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3.5 font-mono text-[15px] tracking-wider outline-none transition-[border-color,box-shadow] placeholder:font-sans placeholder:tracking-normal placeholder:text-ink-faint focus:border-brand-500 focus:shadow-focus"
        />
        <Button type="submit" disabled={!valid}>
          Check
        </Button>
      </form>
    </Card>
  );
}

function Shortcuts({ isAdmin }) {
  const links = isAdmin ? [...QUICK_LINKS, ADMIN_LINK] : QUICK_LINKS;
  return (
    <ul className={cn('grid gap-4 lg:col-span-3', links.length === 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-3')}>
      {links.map(({ to, icon: Icon, title, text }, i) => (
        <m.li key={title} {...reveal(0.05 * (i + 1))}>
          <Link
            to={to}
            className={cn(
              'group flex h-full items-center gap-3 rounded-2xl border border-line bg-surface p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card',
              links.length === 3 && 'sm:flex-col sm:items-start sm:justify-between sm:gap-6 sm:p-5',
            )}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-50 text-gold-700 transition-colors group-hover:bg-brand-50 group-hover:text-brand-700">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1 font-semibold">
                {title}
                <ArrowUpRight className="size-4 text-ink-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-700" aria-hidden />
              </span>
              <span className="block text-sm text-ink-muted">{text}</span>
            </span>
          </Link>
        </m.li>
      ))}
    </ul>
  );
}

/** Always dark maroon, in both themes, so the fixed light colours below keep their contrast. */
function MemberPerks() {
  return (
    <m.div
      {...reveal(0.05)}
      className="relative isolate overflow-hidden rounded-2xl bg-brand-950 p-6 text-white shadow-card lg:col-span-3"
    >
      <span aria-hidden className="absolute -right-16 -top-20 -z-10 size-64 rounded-full bg-[#D7A548]/25 blur-3xl" />
      <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <h2 className="font-semibold text-white">A free account takes care of the rest</h2>
          <ul className="mt-4 grid gap-2.5 text-sm text-[#F2DCE3] md:grid-cols-2">
            {MEMBER_PERKS.map((perk) => (
              <li key={perk} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-[#ECC66C]" aria-hidden />
                {perk}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex gap-2 sm:flex-col">
          <Button asChild className="flex-1 bg-[#ECC66C] text-[#2E0A18] hover:bg-[#F3D89B] active:bg-[#ECC66C] dark:hover:bg-[#F3D89B] dark:active:bg-[#ECC66C]">
            <Link to="/signup">Create account</Link>
          </Button>
          <Button asChild variant="ghost" className="flex-1 text-white hover:bg-white/10 hover:text-white">
            <Link to="/signin">Sign in</Link>
          </Button>
        </div>
      </div>
    </m.div>
  );
}

export function QuickActions({ signedIn, isAdmin }) {
  return (
    <section aria-label="Quick actions" className="container mt-6 grid gap-4 lg:grid-cols-5">
      <m.div {...reveal()} className="lg:col-span-2">
        <PnrQuickCheck />
      </m.div>
      {signedIn ? <Shortcuts isAdmin={isAdmin} /> : <MemberPerks />}
    </section>
  );
}

/* ── Popular routes, with a choice of travel day ─────────────────────────────── */

function travelDays() {
  const today = new Date();
  const tomorrow = addDays(today, 1);
  return [
    { id: 'tomorrow', label: 'Tomorrow', date: tomorrow },
    { id: 'weekend', label: 'This weekend', date: nextSaturday(today) },
    { id: 'next-week', label: 'Next week', date: addDays(today, 7) },
  ];
}

export function PopularRoutes() {
  const days = travelDays();
  const [dayId, setDayId] = useState(days[0].id);
  const day = days.find((d) => d.id === dayId) ?? days[0];
  const date = toISODate(day.date);

  return (
    <section aria-labelledby="routes-title" id="routes" className="container scroll-mt-24 py-16 sm:py-20">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <SectionHeading
          id="routes-title"
          eyebrow="Popular routes"
          title="Where travellers are heading"
          text={`Pick a day, then tap a route to see its trains on ${format(day.date, 'EEE, d MMM')}.`}
        />
        <div role="group" aria-label="Travel day" className="isolate flex w-fit shrink-0 rounded-full border border-line bg-surface p-1 shadow-xs">
          {days.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDayId(d.id)}
              aria-pressed={d.id === dayId}
              className={cn(
                'relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
                d.id === dayId ? 'text-white' : 'text-ink-soft hover:text-ink',
              )}
            >
              {d.id === dayId && (
                <m.span layoutId="route-day" className="absolute inset-0 -z-0 rounded-full bg-brand-600" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
              )}
              <span className="relative">{d.label}</span>
            </button>
          ))}
        </div>
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {POPULAR_ROUTES.map((route, i) => (
          <m.li key={route.city} {...reveal(0.03 * i)}>
            <Link
              to={searchUrl({ ...route, date })}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-card sm:p-5"
            >
              <span className="flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-ink-soft sm:text-sm">
                {route.from.code}
                <span className="relative h-px flex-1 bg-line-strong">
                  <span className="absolute -top-[3px] left-0 size-[7px] rounded-full bg-brand-600 transition-[left] duration-500 ease-out group-hover:left-[calc(100%-7px)]" />
                </span>
                {route.to.code}
              </span>
              <span className="mb-3 mt-3 text-sm font-semibold sm:mb-0 sm:mt-4 sm:text-base">{route.city}</span>
              <span className="mb-4 mt-1 hidden text-sm text-ink-muted sm:block">
                {route.from.name} to {route.to.name}
              </span>
              <span className="mt-auto inline-flex w-fit items-center rounded-full bg-gold-50 px-2.5 py-0.5 text-xs font-medium text-gold-800 ring-1 ring-inset ring-gold-200">
                {route.known}
              </span>
            </Link>
          </m.li>
        ))}
      </ul>
    </section>
  );
}

/* ── How it works ─────────────────────────────────────────────────────────────── */

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="border-y border-line bg-surface">
      <div className="container py-16 sm:py-20">
        <SectionHeading id="how-title" eyebrow="How it works" title="From search to seat in four steps" className="mx-auto text-center [&>p]:justify-center" />
        <ol className="relative mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {/* Connector behind the step icons on wide screens */}
          <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-6 hidden h-px border-t border-dashed border-gold-400/70 lg:block" />
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <m.li key={title} {...reveal(0.08 * i)} className="relative flex flex-col items-center text-center">
              <span className="relative grid size-12 place-items-center rounded-2xl bg-brand-600 text-white shadow-card ring-8 ring-surface">
                <Icon className="size-5" aria-hidden />
                <span className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-gold-400 text-[11px] font-semibold text-[#2E0A18] shadow-xs">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-5 font-semibold">{title}</h3>
              <p className="mt-1.5 max-w-60 text-sm text-ink-muted">{text}</p>
            </m.li>
          ))}
        </ol>
        <div className="mt-12 flex justify-center">
          <Button size="lg" onClick={goToSearch}>
            <Search className="size-5" aria-hidden /> Start your search
          </Button>
        </div>
      </div>
    </section>
  );
}

/* ── Travel classes: pick one, read about it, search with it ─────────────────── */

export function TravelClasses() {
  const [code, setCode] = useState('3A');
  const pick = useClassPick((s) => s.pick);
  const current = CLASSES.find((c) => c.code === code) ?? CLASSES[0];
  const KindIcon = current.kind === 'Seat' ? Armchair : BedDouble;

  return (
    <section aria-labelledby="classes-title" id="classes" className="scroll-mt-24 border-b border-line bg-surface-subtle">
      <div className="container py-16 sm:py-20">
        <SectionHeading
          id="classes-title"
          eyebrow="Travel classes"
          title="Which class should I book?"
          text="Tap a class to see what it is like, then search for trains that have it."
        />
        <div className="mt-10 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div role="group" aria-label="Travel class" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-2 lg:overflow-visible lg:px-0 lg:pb-0">
            {CLASSES.map((c) => {
              const active = c.code === code;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCode(c.code)}
                  aria-pressed={active}
                  className={cn(
                    'flex shrink-0 items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all',
                    active
                      ? 'border-brand-600 bg-surface shadow-card ring-1 ring-brand-600'
                      : 'border-line bg-surface hover:border-line-strong',
                  )}
                >
                  <span
                    className={cn(
                      'grid h-8 min-w-10 place-items-center rounded-lg px-1.5 font-mono text-sm font-semibold transition-colors',
                      active ? 'bg-brand-600 text-white' : 'bg-surface-muted text-ink-soft',
                    )}
                  >
                    {c.code}
                  </span>
                  <span className="whitespace-nowrap text-sm font-medium">{c.name}</span>
                </button>
              );
            })}
          </div>

          <div aria-live="polite" className="relative overflow-hidden rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
            <span aria-hidden className="absolute -right-20 -top-20 size-56 rounded-full bg-gold-100/70 blur-2xl" />
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={current.code}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="relative"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded-lg bg-brand-600 px-2.5 py-1 font-mono text-lg font-semibold text-white">{current.code}</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-50 px-2.5 py-1 text-xs font-medium text-gold-800 ring-1 ring-inset ring-gold-200">
                    <KindIcon className="size-3.5" aria-hidden />
                    {current.kind}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-semibold">{current.name}</h3>
                <p className="mt-2 leading-relaxed text-ink-muted">{current.text}</p>
                <p className="mt-4 text-sm">
                  <span className="font-medium text-ink">Best for: </span>
                  <span className="text-ink-soft">{current.bestFor}</span>
                </p>
                <Button
                  className="mt-7"
                  onClick={() => {
                    pick(current.code);
                    goToSearch();
                  }}
                >
                  Search {current.code} trains <ArrowRight className="size-4" aria-hidden />
                </Button>
              </m.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── FAQ ──────────────────────────────────────────────────────────────────────── */

export function Faq() {
  return (
    <section aria-labelledby="faq-title" id="faq" className="container scroll-mt-24 py-16 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <SectionHeading id="faq-title" eyebrow="Help" title="Questions travellers ask" />
          <p className="mt-3 text-ink-muted">
            Booked already? Your{' '}
            <Link to="/pnr" className="font-medium text-brand-700 underline-offset-4 hover:text-brand-800 hover:underline">
              PNR status
            </Link>{' '}
            and{' '}
            <Link to="/trips" className="font-medium text-brand-700 underline-offset-4 hover:text-brand-800 hover:underline">
              My trips
            </Link>{' '}
            answer most questions about a ticket.
          </p>
        </div>
        <div className="divide-y divide-line rounded-2xl border border-line bg-surface shadow-xs">
          {FAQS.map(({ q, a }) => (
            <details key={q} className="group px-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium outline-none focus-visible:text-brand-700">
                {q}
                <ChevronDown className="size-4 shrink-0 text-ink-faint transition-transform duration-200 group-open:rotate-180 group-open:text-brand-700" aria-hidden />
              </summary>
              <p className="-mt-1 pb-5 text-sm leading-relaxed text-ink-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Closing call to action (guests only) ─────────────────────────────────────── */

export function ClosingCta() {
  return (
    <section aria-labelledby="cta-title" className="container pb-16 sm:pb-20">
      <m.div {...reveal()} className="relative isolate overflow-hidden rounded-3xl bg-brand-950 px-6 py-12 text-center sm:px-12 sm:py-16">
        <span aria-hidden className="absolute -left-20 -top-24 -z-10 size-72 rounded-full bg-[#A82850]/50 blur-3xl" />
        <span aria-hidden className="absolute -bottom-24 -right-16 -z-10 size-72 rounded-full bg-[#D7A548]/25 blur-3xl" />
        <h2 id="cta-title" className="text-balance text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Your next journey starts here
        </h2>
        <p className="mx-auto mt-3 max-w-md text-[#F2DCE3]">
          Create a free account to book tickets, track waitlists and keep every e-ticket in one place.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="bg-[#ECC66C] text-[#2E0A18] hover:bg-[#F3D89B] active:bg-[#ECC66C] dark:hover:bg-[#F3D89B] dark:active:bg-[#ECC66C]">
            <Link to="/signup">Create free account</Link>
          </Button>
          <Button size="lg" variant="ghost" className="text-white hover:bg-white/10 hover:text-white" onClick={goToSearch}>
            Search trains
          </Button>
        </div>
      </m.div>
    </section>
  );
}
