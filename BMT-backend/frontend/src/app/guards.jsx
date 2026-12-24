import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router-dom';
import { useSession } from '@/features/auth/hooks';
import { Spinner } from '@/components/ui';
import { safeNext } from '@/lib/safeNext';

function FullPageSpinner() {
  return (
    <div className="grid min-h-[50vh] place-items-center text-brand-700">
      <Spinner className="size-6" label="Checking your session" />
    </div>
  );
}

export function RequireAuth() {
  const { status } = useSession();
  const location = useLocation();
  if (status === 'loading') return <FullPageSpinner />;
  if (status === 'guest') {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/signin?next=${next}`} replace />;
  }
  return <Outlet />;
}

export function RequireAdmin() {
  const { status, isAdmin } = useSession();
  if (status === 'loading') return <FullPageSpinner />;
  if (status === 'guest') return <Navigate to="/signin?next=%2Fadmin" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}

/** Signed-in users skip the auth screens and go where they were heading. */
export function GuestOnly() {
  const { status } = useSession();
  const [params] = useSearchParams();
  if (status === 'loading') return <FullPageSpinner />;
  if (status === 'authenticated') return <Navigate to={safeNext(params.get('next'))} replace />;
  return <Outlet />;
}
