import { api } from '@/lib/http';

/** user-service, through the gateway at /api/users/* */
export const authApi = {
  signIn: ({ email, password }) => api.post('/users/auth/login', { email, password }),
  google: (token) => api.post('/users/auth/google-auth', { idToken: token }),

  // Sign-up is two steps: send an e-mail code, then verify it to create the account.
  // The server keeps the pending sign-up in an httpOnly `otp_session` cookie.
  requestSignUpCode: ({ firstName, lastName, email, password }) =>
    api.post('/users/auth/send-otp', { firstName, lastName, email, password, confirmPassword: password }),
  verifySignUpCode: (otp) => api.post('/users/auth/verify-otp', { otp }),

  requestPasswordReset: (email) => api.post('/users/auth/forgot-password', { email }),
  resetPassword: ({ otp, otpSessionId, password }) =>
    api.post('/users/auth/reset-password', { otp, otpSessionId, newPassword: password, confirmPassword: password }),

  signOut: (refreshToken) => api.post('/users/auth/logout', { refreshToken }),
  me: () => api.get('/users/user/profile').then((res) => res.data.user),
};
