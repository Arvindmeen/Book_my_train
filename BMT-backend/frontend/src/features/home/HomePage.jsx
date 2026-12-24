import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSession } from '@/features/auth/hooks';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { prefetchWhenIdle } from '@/lib/prefetch';
import { Hero, HeroSearch, NextTrip } from './components/Hero';
import { ClosingCta, Faq, HowItWorks, PopularRoutes, QuickActions, TravelClasses } from './components/Sections';

/** Links such as /#faq from other pages: scroll to the section once the page has rendered. */
function useScrollToHash() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = setTimeout(() => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      target?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }, 60);
    return () => clearTimeout(id);
  }, [hash]);
}

export default function HomePage() {
  useEffect(() => prefetchWhenIdle(() => import('@/features/search/SearchPage')), []);
  useDocumentTitle('Train tickets in a few taps', {
    index: true,
    description: 'Search Indian Railways trains, compare live seats and fares for every class, pay securely and get your e-ticket instantly.',
  });
  useScrollToHash();
  const { user, status, isAdmin } = useSession();
  const signedIn = status === 'authenticated';

  return (
    <>
      <Hero user={signedIn ? user : null} />
      <HeroSearch />
      {signedIn && <NextTrip />}
      <QuickActions signedIn={signedIn} isAdmin={isAdmin} />
      <PopularRoutes />
      <HowItWorks />
      <TravelClasses />
      <Faq />
      {!signedIn && <ClosingCta />}
    </>
  );
}
