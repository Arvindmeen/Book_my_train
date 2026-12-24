import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui';

export function AuthHeader({ title, description, onBack }) {
  return (
    <div className="mb-8 space-y-2">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="-ml-1 mb-4 inline-flex items-center gap-1.5 rounded-lg px-1 py-0.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden /> Back
        </button>
      )}
      <h1 className="text-[28px] font-semibold leading-tight">{title}</h1>
      {description && <p className="text-[15px] text-ink-muted">{description}</p>}
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-ink-faint">
      <span className="h-px flex-1 bg-line" />
      or
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

/** Link to another auth screen that keeps the `next` destination. */
export function AuthLink({ to, children }) {
  const [params] = useSearchParams();
  const next = params.get('next');
  return (
    <Link to={next ? `${to}?next=${encodeURIComponent(next)}` : to} className="font-medium text-brand-700 hover:text-brand-800 hover:underline underline-offset-4">
      {children}
    </Link>
  );
}

/** "Resend code" with a cooldown so people don't hit the OTP rate limit by accident. */
export function ResendCode({ onResend, cooldown = 30 }) {
  const [secondsLeft, setSecondsLeft] = useState(cooldown);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const resend = async () => {
    setSending(true);
    try {
      await onResend();
      setSecondsLeft(cooldown);
    } finally {
      setSending(false);
    }
  };

  return (
    <p className="text-center text-sm text-ink-muted">
      Didn&apos;t get it?{' '}
      {secondsLeft > 0 ? (
        <span className="tabular">Resend in {secondsLeft}s</span>
      ) : (
        <Button variant="link" onClick={resend} loading={sending} className="text-sm">
          Resend code
        </Button>
      )}
    </p>
  );
}
