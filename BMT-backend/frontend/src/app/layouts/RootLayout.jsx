import { useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { m } from 'framer-motion';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { RouteFocus } from './routeFocus';

export function RootLayout() {
  const { pathname } = useLocation();
  const mainRef = useRef(null);
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:shadow-pop"
      >
        Skip to content
      </a>
      <Header />
      <m.main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        key={pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="flex-1 outline-none"
      >
        <Outlet />
      </m.main>
      <Footer />
      <RouteFocus mainRef={mainRef} />
      <ScrollRestoration />
    </div>
  );
}
