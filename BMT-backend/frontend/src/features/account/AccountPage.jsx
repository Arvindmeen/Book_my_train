import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { KeyRound, Mail } from 'lucide-react';
import { Alert, Avatar, Button, Card, Dialog, Input, PasswordInput, Select } from '@/components/ui';
import { session } from '@/lib/session';
import { useDocumentTitle } from '@/lib/useDocumentTitle';
import { sessionKey, useSession } from '@/features/auth/hooks';
import { BERTHS } from '@/features/booking/schema';
import { accountApi } from './api';
import { passwordSchema, profileSchema, toProfileForm } from './schemas';

const GENDER_OPTIONS = [
  { value: '', label: 'Prefer not to say' },
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
];

function Section({ title, description, children }) {
  return (
    <Card as="section" className="p-5 sm:p-6">
      <h2 className="font-semibold">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-ink-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </Card>
  );
}

function ProfileForm({ user }) {
  const queryClient = useQueryClient();
  const form = useForm({ resolver: zodResolver(profileSchema), defaultValues: toProfileForm(user) });
  const { register, handleSubmit, formState, reset } = form;
  const save = useMutation({
    mutationFn: accountApi.updateProfile,
    onSuccess: (updated) => {
      queryClient.setQueryData(sessionKey, updated);
      reset(toProfileForm(updated));
      toast.success('Profile saved');
    },
  });
  const e = formState.errors;

  return (
    <form onSubmit={handleSubmit((values) => save.mutate({ ...values, gender: values.gender || null, dateOfBirth: values.dateOfBirth || null, phone: values.phone || null }))} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="First name" autoComplete="given-name" error={e.firstName?.message} {...register('firstName')} />
        <Input label="Last name" autoComplete="family-name" error={e.lastName?.message} {...register('lastName')} />
        <Input label="Mobile number" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="98765 43210" hint="Optional. For trip updates." error={e.phone?.message} {...register('phone')} />
        <Input label="Date of birth" type="date" autoComplete="bday" max={new Date().toISOString().slice(0, 10)} error={e.dateOfBirth?.message} {...register('dateOfBirth')} />
        <Select label="Gender" options={GENDER_OPTIONS} error={e.gender?.message} {...register('gender')} />
        <Select label="Berth preference" options={BERTHS} {...register('berthPreference')} />
      </div>
      {save.isError && <Alert tone="error">{save.error.message}</Alert>}
      <div className="flex items-center justify-end gap-3 pt-1">
        {formState.isDirty && (
          <Button type="button" variant="ghost" onClick={() => reset()}>
            Discard
          </Button>
        )}
        <Button type="submit" loading={save.isPending} disabled={!formState.isDirty}>
          Save changes
        </Button>
      </div>
    </form>
  );
}

function PasswordForm() {
  const { register, handleSubmit, formState, reset, setError } = useForm({ resolver: zodResolver(passwordSchema) });
  const change = useMutation({
    mutationFn: accountApi.changePassword,
    onSuccess: () => {
      reset();
      toast.success('Password changed');
    },
    onError: (error) => {
      if (/current password/i.test(error.message)) setError('currentPassword', { message: 'That password is incorrect' });
    },
  });
  const e = formState.errors;
  return (
    <form onSubmit={handleSubmit((v) => change.mutate(v))} noValidate className="space-y-4">
      <PasswordInput label="Current password" autoComplete="current-password" error={e.currentPassword?.message} {...register('currentPassword')} />
      <PasswordInput label="New password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number." error={e.newPassword?.message} {...register('newPassword')} />
      {change.isError && !e.currentPassword && <Alert tone="error">{change.error.message}</Alert>}
      <div className="flex justify-end">
        <Button type="submit" variant="secondary" loading={change.isPending}>
          Update password
        </Button>
      </div>
    </form>
  );
}

function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: accountApi.deleteAccount,
    onSuccess: () => {
      session.clear();
      queryClient.clear();
      navigate('/', { replace: true });
      toast.success('Your account has been deleted');
    },
  });
  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-muted">Permanently delete your account and personal details. Booked tickets stay valid.</p>
        <Button variant="danger" className="shrink-0" onClick={() => setOpen(true)}>
          Delete account
        </Button>
      </div>
      <Dialog
        open={open}
        onClose={() => !remove.isPending && setOpen(false)}
        title="Delete your account?"
        description="This permanently removes your profile and signs you out everywhere. It can't be undone."
      >
        {remove.isError && <Alert tone="error">{remove.error.message}</Alert>}
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setOpen(false)} disabled={remove.isPending}>
            Keep my account
          </Button>
          <Button variant="danger" onClick={() => remove.mutate()} loading={remove.isPending}>
            Delete permanently
          </Button>
        </div>
      </Dialog>
    </>
  );
}

export default function AccountPage() {
  useDocumentTitle('Account');
  const { user } = useSession();
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ');

  return (
    <div className="container max-w-2xl space-y-6 py-8 sm:py-10">
      <div className="flex items-center gap-4">
        <Avatar src={user?.profilePicture} name={fullName} className="size-14 text-lg" />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold">{fullName || 'Your account'}</h1>
          <p className="flex items-center gap-1.5 truncate text-sm text-ink-muted">
            <Mail className="size-3.5 shrink-0" aria-hidden /> {user?.email}
          </p>
        </div>
      </div>

      <Section title="Traveller details" description="We use these to fill in passenger 1 when you book, so checkout takes seconds.">
        <ProfileForm key={user?.id} user={user} />
      </Section>

      <Section title="Password" description={user?.hasPassword ? 'Change the password you use to sign in.' : undefined}>
        {user?.hasPassword ? (
          <PasswordForm />
        ) : (
          <p className="flex items-center gap-2 text-sm text-ink-soft">
            <KeyRound className="size-4 text-ink-faint" aria-hidden /> You sign in with Google, so there&apos;s no password to manage here.
          </p>
        )}
      </Section>

      <Section title="Delete account">
        <DeleteAccount />
      </Section>
    </div>
  );
}
