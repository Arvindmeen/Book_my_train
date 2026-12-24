import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, Button, Input, PasswordInput } from '@/components/ui';
import { AuthHeader, AuthLink, OrDivider } from '../components/AuthParts';
import { GoogleButton } from '../components/GoogleButton';
import { useSignIn } from '../hooks';
import { signInSchema } from '../schemas';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

export default function SignInPage() {
  useDocumentTitle('Sign in', {
    index: true,
    description: 'Sign in to Book My Train to book train tickets, track your PNR and manage your trips.',
  });
  const signIn = useSignIn();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(signInSchema), defaultValues: { email: '', password: '' } });

  // On success the session updates and <GuestOnly> sends the traveller to `next`.
  const onSubmit = (values) =>
    signIn.mutate(values, {
      onSuccess: (user) => toast.success(`Welcome back, ${user.firstName}`),
    });

  return (
    <>
      <AuthHeader title="Sign in" description="Welcome back. Pick up right where you left off." />

      <GoogleButton />
      <OrDivider />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {signIn.error && <Alert tone="error">{signIn.error.message}</Alert>}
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
        <div className="space-y-1.5">
          <PasswordInput
            label="Password"
            autoComplete="current-password"
            placeholder="Your password"
            error={errors.password?.message}
            {...register('password')}
          />
          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-sm font-medium text-brand-700 hover:text-brand-800 hover:underline underline-offset-4">
              Forgot password?
            </Link>
          </div>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={signIn.isPending}>
          Sign in
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-ink-muted">
        New to Book My Train? <AuthLink to="/signup">Create an account</AuthLink>
      </p>
    </>
  );
}
