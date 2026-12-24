import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';
import { TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui';
import { StatusScreen } from './StatusScreen';

/** Shown when a page throws while rendering or fails to load its code chunk. */
export function RouteErrorPage() {
  const error = useRouteError();
  if (import.meta.env.DEV) console.error(error);

  // A new deployment replaced the chunk this tab was trying to load.
  const isStaleChunk = error instanceof TypeError && /dynamically imported module|Importing a module script/i.test(error.message);

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <StatusScreen code="404" title="Page not found" action={<Button asChild><Link to="/">Back to home</Link></Button>} />;
  }

  return (
    <div className="min-h-dvh bg-surface-subtle">
      <StatusScreen
        icon={TriangleAlert}
        title={isStaleChunk ? 'A new version is available' : 'Something went wrong'}
        description={
          isStaleChunk
            ? 'We updated Book My Train while you were here. Reload to continue.'
            : "We hit an unexpected problem. Your bookings are safe — please try again."
        }
        action={
          <>
            <Button onClick={() => window.location.reload()}>Reload page</Button>
            <Button asChild variant="secondary">
              <a href="/">Go home</a>
            </Button>
          </>
        }
      />
    </div>
  );
}
