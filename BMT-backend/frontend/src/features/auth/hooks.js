import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { session } from '@/lib/session';
import { authApi } from './api';

export const sessionKey = ['session', 'me'];

/**
 * The signed-in user, or null for guests.
 * status: 'loading' while we check an existing session, then 'authenticated' | 'guest'.
 */
export function useSession() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: sessionKey,
    queryFn: async () => (session.hasSession() ? authApi.me() : null),
    staleTime: 5 * 60_000,
    retry: false,
  });

  // When the HTTP layer gives up on a session (refresh failed, other tab signed out), drop the user.
  useEffect(() => session.onClear(() => queryClient.setQueryData(sessionKey, null)), [queryClient]);

  const user = query.data ?? null;
  const status = query.isPending ? 'loading' : user ? 'authenticated' : 'guest';
  return { user, status, isAdmin: user?.role === 'ADMIN' };
}

/**
 * Wraps a call that returns an auth response: stores the tokens, seeds the session
 * cache and resolves with the user, so every sign-in mutation yields the user.
 */
function useEstablishSession() {
  const queryClient = useQueryClient();
  return async (request) => {
    const response = await request;
    session.save(response);
    queryClient.setQueryData(sessionKey, response.loggedInUser);
    return response.loggedInUser;
  };
}

export function useSignIn() {
  const establish = useEstablishSession();
  return useMutation({ mutationFn: (credentials) => establish(authApi.signIn(credentials)) });
}

export function useGoogleSignIn() {
  const establish = useEstablishSession();
  return useMutation({ mutationFn: (token) => establish(authApi.google(token)) });
}

export function useRequestSignUpCode() {
  return useMutation({ mutationFn: authApi.requestSignUpCode });
}

/** Verify the e-mail code, then sign straight in so the traveller lands ready to book. */
export function useCompleteSignUp() {
  const establish = useEstablishSession();
  return useMutation({
    mutationFn: async ({ otp, email, password }) => {
      await authApi.verifySignUpCode(otp);
      return establish(authApi.signIn({ email, password }));
    },
  });
}

export function useRequestPasswordReset() {
  return useMutation({ mutationFn: authApi.requestPasswordReset });
}

export function useResetPassword() {
  const establish = useEstablishSession();
  return useMutation({
    mutationFn: async ({ otp, otpSessionId, email, password }) => {
      await authApi.resetPassword({ otp, otpSessionId, password });
      return establish(authApi.signIn({ email, password }));
    },
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => authApi.signOut(session.getRefreshToken()).catch(() => null),
    onSettled: () => {
      session.clear();
      queryClient.clear();
      queryClient.setQueryData(sessionKey, null);
    },
  });
}
