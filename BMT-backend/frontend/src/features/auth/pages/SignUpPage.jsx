import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, Button, Input, PasswordInput } from '@/components/ui';
import { AuthHeader, AuthLink, OrDivider } from '../components/AuthParts';
import { GoogleButton } from '../components/GoogleButton';
import { StepTransition } from '../components/StepTransition';
import { VerifyCodeStep } from '../components/VerifyCodeStep';
import { useCompleteSignUp, useRequestSignUpCode } from '../hooks';
import { signUpSchema } from '../schemas';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

function DetailsStep({ defaultValues, onCodeSent }) {
  const requestCode = useRequestSignUpCode();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(signUpSchema), defaultValues });

  const onSubmit = (values) =>
    requestCode.mutate(values, {
      onSuccess: () => onCodeSent(values),
      onError: (error) => {
        if (error.status === 409) setError('email', { message: 'An account with this e-mail already exists.' });
      },
    });

  const formError = requestCode.error?.status === 409 ? null : requestCode.error;

  return (
    <>
      <AuthHeader title="Create your account" description="It takes less than a minute. No spam, ever." />

      <GoogleButton label="Sign up with Google" />
      <OrDivider />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {formError && <Alert tone="error">{formError.message}</Alert>}
        <div className="grid grid-cols-2 gap-3">
          <Input label="First name" autoComplete="given-name" autoFocus error={errors.firstName?.message} {...register('firstName')} />
          <Input label="Last name" autoComplete="family-name" error={errors.lastName?.message} {...register('lastName')} />
        </div>
        <Input
          label="E-mail"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@example.com"
          hint="Your tickets will be sent here."
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordInput
          label="Password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number."
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" size="lg" className="w-full" loading={requestCode.isPending}>
          Continue
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-ink-muted">
        Already have an account? <AuthLink to="/signin">Sign in</AuthLink>
      </p>
    </>
  );
}

const EMPTY = { firstName: '', lastName: '', email: '', password: '' };

export default function SignUpPage() {
  useDocumentTitle('Create an account', {
    index: true,
    description: 'Create a free Book My Train account to book Indian Railways tickets in a few taps.',
  });
  // `details` survives going back, so the form is refilled instead of emptied.
  const [details, setDetails] = useState(EMPTY);
  const [step, setStep] = useState('details');
  const requestCode = useRequestSignUpCode();
  const completeSignUp = useCompleteSignUp();

  return (
    <StepTransition step={step} direction={step === 'verify' ? 1 : -1}>
      {step === 'verify' ? (
        <VerifyCodeStep
          email={details.email}
          submitLabel="Verify and create account"
          onBack={() => setStep('details')}
          onResend={async () => {
            await requestCode.mutateAsync(details);
            toast.success('We sent you a new code');
          }}
          onVerify={async (otp) => {
            const user = await completeSignUp.mutateAsync({ otp, email: details.email, password: details.password });
            toast.success(`Welcome aboard, ${user.firstName}!`);
          }}
        />
      ) : (
        <DetailsStep
          defaultValues={details}
          onCodeSent={(values) => {
            setDetails(values);
            setStep('verify');
          }}
        />
      )}
    </StepTransition>
  );
}
