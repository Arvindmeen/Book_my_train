import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, Button, Input, PasswordInput } from '@/components/ui';
import { AuthHeader, AuthLink } from '../components/AuthParts';
import { StepTransition } from '../components/StepTransition';
import { VerifyCodeStep } from '../components/VerifyCodeStep';
import { useRequestPasswordReset, useResetPassword } from '../hooks';
import { emailSchema, resetPasswordSchema } from '../schemas';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

function EmailStep({ defaultEmail, onCodeSent }) {
  const requestReset = useRequestPasswordReset();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(emailSchema), defaultValues: { email: defaultEmail } });

  const onSubmit = ({ email }) =>
    requestReset.mutate(email, { onSuccess: ({ otpSessionId }) => onCodeSent({ email, otpSessionId }) });

  return (
    <>
      <AuthHeader
        title="Reset your password"
        description="Enter the e-mail you signed up with and we'll send you a code."
      />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {requestReset.error && <Alert tone="error">{requestReset.error.message}</Alert>}
        <Input
          label="E-mail"
          type="email"
          icon={Mail}
          autoComplete="email"
          autoFocus
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Button type="submit" size="lg" className="w-full" loading={requestReset.isPending}>
          Send code
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-ink-muted">
        Remembered it? <AuthLink to="/signin">Back to sign in</AuthLink>
      </p>
    </>
  );
}

function NewPasswordStep({ email, otpSessionId: initialSessionId, onBack }) {
  const [otpSessionId, setOtpSessionId] = useState(initialSessionId);
  const requestReset = useRequestPasswordReset();
  const resetPassword = useResetPassword();
  const {
    register,
    trigger,
    getValues,
    formState: { errors },
  } = useForm({ resolver: zodResolver(resetPasswordSchema), defaultValues: { password: '' } });

  return (
    <VerifyCodeStep
      email={email}
      title="Choose a new password"
      submitLabel="Reset password and sign in"
      onBack={onBack}
      onResend={async () => {
        const res = await requestReset.mutateAsync(email);
        setOtpSessionId(res.otpSessionId);
        toast.success('We sent you a new code');
      }}
      onVerify={async (otp) => {
        if (!(await trigger('password'))) return;
        await resetPassword.mutateAsync({ otp, otpSessionId, email, password: getValues('password') });
        toast.success('Password updated. You are signed in.');
      }}
    >
      <PasswordInput
        label="New password"
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        error={errors.password?.message}
        {...register('password')}
      />
    </VerifyCodeStep>
  );
}

export default function ForgotPasswordPage() {
  useDocumentTitle('Reset your password');
  const [request, setRequest] = useState(null);
  const [email, setEmail] = useState('');

  return (
    <StepTransition step={request ? 'verify' : 'email'} direction={request ? 1 : -1}>
      {request ? (
        <NewPasswordStep {...request} onBack={() => setRequest(null)} />
      ) : (
        <EmailStep
          defaultEmail={email}
          onCodeSent={(value) => {
            setEmail(value.email);
            setRequest(value);
          }}
        />
      )}
    </StepTransition>
  );
}
