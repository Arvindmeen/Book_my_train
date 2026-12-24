import { useState } from 'react';
import { Alert, Button, OtpInput } from '@/components/ui';
import { AuthHeader, ResendCode } from './AuthParts';

const CODE_LENGTH = 6;

/**
 * Shared "enter the code we e-mailed you" step.
 * `onVerify(code)` must return a promise; a rejection shows its message and clears the boxes.
 */
export function VerifyCodeStep({ email, title = 'Check your inbox', onVerify, onResend, onBack, submitLabel = 'Verify', children }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  const verify = async (value = code) => {
    if (value.length !== CODE_LENGTH || pending) return;
    setPending(true);
    setError(null);
    try {
      await onVerify(value);
    } catch (err) {
      setError(err.message);
      setCode('');
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <AuthHeader
        onBack={onBack}
        title={title}
        description={
          <>
            We sent a {CODE_LENGTH}-digit code to <span className="font-medium text-ink">{email}</span>. It expires in 5
            minutes.
          </>
        }
      />
      <form
        noValidate
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          verify();
        }}
      >
        {error && <Alert tone="error">{error}</Alert>}
        <OtpInput
          length={CODE_LENGTH}
          value={code}
          onChange={(value) => {
            setCode(value);
            if (error) setError(null);
          }}
          onComplete={children ? undefined : verify}
          invalid={Boolean(error)}
          disabled={pending}
          autoFocus
        />
        {children}
        <Button type="submit" size="lg" className="w-full" loading={pending} disabled={code.length !== CODE_LENGTH}>
          {submitLabel}
        </Button>
        <ResendCode
          onResend={async () => {
            try {
              await onResend();
              setError(null);
            } catch (err) {
              setError(err.message);
            }
          }}
        />
      </form>
    </>
  );
}
