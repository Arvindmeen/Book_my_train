import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { AppProviders } from '@/app/providers';
import { router } from '@/app/router';
import '@/styles/index.css';

// Remove any service worker left behind by the previous version of the site,
// so returning visitors don't get a stale cached app.
navigator.serviceWorker?.getRegistrations?.().then((registrations) => registrations.forEach((r) => r.unregister()));

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
);
