import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RootLayout } from './layouts/RootLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { GuestOnly, RequireAdmin, RequireAuth } from './guards';
import { RouteErrorPage } from './pages/RouteErrorPage';

/** Lazy-load a page module so each screen ships as its own chunk. */
const page = (load) => async () => ({ Component: (await load()).default });

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, lazy: page(() => import('@/features/home/HomePage')) },

      { path: 'search', lazy: page(() => import('@/features/search/SearchPage')) },

      { path: 'pnr', lazy: page(() => import('@/features/pnr/PnrPage')) },
      {
        element: <RequireAuth />,
        children: [
          { path: 'book/:scheduleId', lazy: page(() => import('@/features/booking/BookPage')) },
          { path: 'trips', lazy: page(() => import('@/features/trips/TripsPage')) },
          { path: 'trips/:bookingId', lazy: page(() => import('@/features/booking/TicketPage')) },
          { path: 'account', lazy: page(() => import('@/features/account/AccountPage')) },
        ],
      },
      {
        element: <RequireAdmin />,
        children: [
          {
            path: 'admin',
            lazy: async () => ({ Component: (await import('@/features/admin/components/AdminLayout')).AdminLayout }),
            children: [
              { index: true, lazy: page(() => import('@/features/admin/pages/OverviewPage')) },
              { path: 'bookings', lazy: page(() => import('@/features/admin/pages/BookingsPage')) },
              { path: 'schedules', lazy: page(() => import('@/features/admin/pages/SchedulesPage')) },
              { path: 'trains', lazy: page(() => import('@/features/admin/pages/TrainsPage')) },
              { path: 'trains/new', lazy: page(() => import('@/features/admin/pages/NewTrainPage')) },
              { path: 'trains/:trainId', lazy: page(() => import('@/features/admin/pages/TrainDetailPage')) },
              { path: 'stations', lazy: page(() => import('@/features/admin/pages/StationsPage')) },
              { path: 'health', lazy: page(() => import('@/features/admin/pages/HealthPage')) },
              { path: '*', element: <Navigate to="/admin" replace /> },
            ],
          },
        ],
      },

      // Old URLs from the previous site.
      { path: 'login', element: <Navigate to="/signin" replace /> },
      { path: 'register', element: <Navigate to="/signup" replace /> },
      { path: 'bookings/*', element: <Navigate to="/trips" replace /> },
      { path: 'my-bookings', element: <Navigate to="/trips" replace /> },
      { path: 'profile', element: <Navigate to="/account" replace /> },

      { path: '*', lazy: page(() => import('./pages/NotFoundPage')) },
    ],
  },
  {
    element: <GuestOnly />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: 'signin', lazy: page(() => import('@/features/auth/pages/SignInPage')) },
          { path: 'signup', lazy: page(() => import('@/features/auth/pages/SignUpPage')) },
          { path: 'forgot-password', lazy: page(() => import('@/features/auth/pages/ForgotPasswordPage')) },
        ],
      },
    ],
  },
]);
