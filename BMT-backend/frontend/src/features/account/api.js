import { api } from '@/lib/http';

/** user-service profile endpoints, through the gateway. */
export const accountApi = {
  updateProfile: (profile) => api.put('/users/user/profile', profile).then((res) => res.data.user),
  changePassword: ({ currentPassword, newPassword }) =>
    api.put('/users/user/change-password', { oldPassword: currentPassword, newPassword, confirmPassword: newPassword }),
  deleteAccount: () => api.delete('/users/user/profile'),
};
