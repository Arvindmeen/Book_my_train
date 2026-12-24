import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { ArrowRight, Ticket, TicketCheck, UserPlus } from 'lucide-react';
import { Button, Card } from '@/components/ui';
import { SearchForm } from '@/features/search/components/SearchForm';
import { useTrips } from '@/features/booking/hooks';
import { groupTrips } from '@/features/booking/tripView';
import { TripCard } from '@/features/trips/components/TripCard';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: 'easeOut', delay },
});

/**
 * Photo: "22222 Rajdhani Express" by Heyranjeet, Wikimedia Commons, CC0 (public domain).
 * Cropped to 4:3; 800 and 1600 px wide, WebP with JPEG fallback. Credit kept in the footer.
 */
function HeroPhoto() {
  return (
    <m.figure
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
      className="relative mx-auto w-full max-w-xl lg:max-w-none"
    >
      {/* Gold frame offset behind the photo */}
      <span aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rounded-[28px] border-2 border-gold-400/60 sm:translate-x-4 sm:translate-y-4" />
      <div className="relative overflow-hidden rounded-[28px] bg-brand-100 shadow-pop ring-1 ring-black/5">
        <m.picture
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
          className="block"
        >
          <source type="image/webp" srcSet="/images/rajdhani-800.webp 800w, /images/rajdhani-1600.webp 1600w" sizes="(min-width: 1024px) 600px, 100vw" />
          <img
            src="/images/rajdhani-1600.jpg"
            srcSet="/images/rajdhani-800.jpg 800w, /images/rajdhani-1600.jpg 1600w"
            sizes="(min-width: 1024px) 600px, 100vw"
            width="1600"
            height="1200"
            alt="Rajdhani Express pulled by an electric locomotive along a green, tree-lined line"
            // React 18 passes the lowercase attribute through; camel-case fetchPriority arrives in React 19.
            // eslint-disable-next-line react/no-unknown-property
            fetchpriority="high"
            decoding="async"
            className="aspect-[4/3] h-auto w-full object-cover"
          />
        </m.picture>
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
        <figcaption className="absolute bottom-3 left-4 text-xs font-medium text-white/90 sm:bottom-4 sm:left-5 sm:text-sm">
          Rajdhani Express
        </figcaption>
      </div>
    </m.figure>
  );
}

/**
 * The opening band. Its colours come from theme tokens, so it is blush and ivory in the light
 * theme and deep maroon in the dark theme. Signed-in travellers get their own greeting and actions.
 */
export function Hero({ user }) {
  const signedIn = Boolean(user);
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-gradient-to-b from-brand-50 via-gold-50 to-surface-subtle">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(rgb(var(--gold-400)/0.35)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:radial-gradient(ellipse_70%_60%_at_20%_10%,black,transparent)]" />
        <div className="absolute -left-40 -top-40 size-[520px] rounded-full bg-brand-200/50 blur-3xl" />
        <div className="absolute -right-32 top-24 size-[440px] rounded-full bg-gold-200/50 blur-3xl" />
      </div>

      <div className="container grid items-center gap-10 pb-28 pt-10 sm:pb-32 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14 lg:pb-40 lg:pt-16">
        <div>
          <m.h1
            {...fadeUp()}
            id="hero-title"
            className="text-balance text-[38px] font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-[56px]"
          >
            {signedIn ? (
              <>
                Where to next,{' '}
                <span className="bg-gradient-to-r from-brand-700 to-gold-700 bg-clip-text text-transparent">{user.firstName}?</span>
              </>
            ) : (
              <>
                Train tickets,{' '}
                <span className="bg-gradient-to-r from-brand-700 to-gold-700 bg-clip-text text-transparent">booked in a minute.</span>
              </>
            )}
          </m.h1>
          <m.p {...fadeUp(0.08)} className="mt-5 max-w-lg text-pretty text-base text-ink-soft sm:text-lg">
            {signedIn
              ? 'Search a route below, or pick up where you left off with your trips and PNR status.'
              : 'Search every train, compare live seats and fares for each class, pay with UPI or card and get your e-ticket instantly.'}
          </m.p>
          <m.div {...fadeUp(0.16)} className="mt-8 flex flex-col gap-3 sm:flex-row">
            {signedIn ? (
              <>
                <Button asChild size="lg">
                  <Link to="/trips">
                    <Ticket className="size-5" aria-hidden /> My trips
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <Link to="/pnr">
                    <TicketCheck className="size-5" aria-hidden /> Check PNR status
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild size="lg">
                  <Link to="/signup">
                    <UserPlus className="size-5" aria-hidden /> Create free account
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <Link to="/pnr">
                    <TicketCheck className="size-5" aria-hidden /> Check PNR status
                  </Link>
                </Button>
              </>
            )}
          </m.div>
        </div>

        <HeroPhoto />
      </div>
    </section>
  );
}

/** The search card, overlapping the bottom of the hero so it is the first thing in reach. */
export function HeroSearch() {
  return (
    <m.div {...fadeUp(0.2)} id="search" className="container relative z-10 -mt-20 scroll-mt-24 sm:-mt-24 lg:-mt-28">
      <Card className="p-4 shadow-pop ring-1 ring-gold-300/40 sm:p-6">
        <SearchForm />
      </Card>
    </m.div>
  );
}

/** For signed-in travellers: their next trip, one tap from the home page. */
export function NextTrip() {
  const trips = useTrips();
  const next = trips.data ? groupTrips(trips.data).upcoming[0] : null;
  if (!next) return null;
  return (
    <m.section {...fadeUp(0.25)} aria-labelledby="next-trip-title" className="container mt-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="next-trip-title" className="text-sm font-semibold text-ink-soft">
          Your next trip
        </h2>
        <Link to="/trips" className="flex items-center gap-1 text-sm font-medium text-brand-700 underline-offset-4 hover:text-brand-800 hover:underline">
          All trips <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
      <TripCard booking={next} />
    </m.section>
  );
}
