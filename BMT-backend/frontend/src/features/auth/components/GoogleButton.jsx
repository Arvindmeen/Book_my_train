import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui';
import { env } from '@/lib/env';
import { useGoogleSignIn } from '../hooks';

const GIS_SRC = 'https://accounts.google.com/gsi/client';
let gisPromise = null;

/** Load Google Identity Services once per page. */
function loadGoogleIdentity() {
  gisPromise ??= new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) return resolve(window.google);
    const script = document.createElement('script');
    script.src = GIS_SRC;
    script.async = true;
    script.onload = () => resolve(window.google);
    script.onerror = () => {
      gisPromise = null;
      reject(new Error('Google sign-in could not load'));
    };
    document.head.appendChild(script);
  });
  return gisPromise;
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.17 3.57-8.81Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.87-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.95H1.27v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.27 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.6 4.59 1.8l3.43-3.43A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.27 6.6l4 3.1C6.22 6.86 8.87 4.75 12 4.75Z" />
    </svg>
  );
}

/**
 * "Continue with Google" using the OAuth popup (token flow).
 * Our own button keeps the look consistent; user-service accepts the access token.
 */
export function GoogleButton({ label = 'Continue with Google' }) {
  const client = useRef(null);
  const [waitingForPopup, setWaitingForPopup] = useState(false);
  const signIn = useGoogleSignIn();

  useEffect(() => {
    let cancelled = false;
    loadGoogleIdentity()
      .then((google) => {
        if (cancelled) return;
        client.current = google.accounts.oauth2.initTokenClient({
          client_id: env.googleClientId,
          scope: 'openid email profile',
          callback: (response) => {
            setWaitingForPopup(false);
            if (response.error || !response.access_token) return;
            signIn.mutate(response.access_token, {
              onSuccess: (user) => toast.success(`Welcome, ${user.firstName}`),
              onError: (error) => toast.error(error.message),
            });
          },
          error_callback: () => setWaitingForPopup(false), // popup closed or blocked
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = () => {
    if (!client.current) {
      toast.error('Google sign-in is unavailable right now. Please use your e-mail instead.');
      return;
    }
    setWaitingForPopup(true);
    client.current.requestAccessToken({ prompt: 'select_account' });
  };

  return (
    <Button variant="secondary" size="lg" className="w-full" onClick={start} loading={waitingForPopup || signIn.isPending}>
      <GoogleGlyph />
      {label}
    </Button>
  );
}
