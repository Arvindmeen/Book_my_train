import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { adminApi } from './api';

export function useAdminStations(search, limit = 100) {
  return useQuery({
    queryKey: ['admin', 'stations', search, limit],
    queryFn: ({ signal }) => adminApi.stations({ search, limit }, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function useAdminTrains(search) {
  return useQuery({
    queryKey: ['admin', 'trains', search],
    queryFn: ({ signal }) => adminApi.trains({ search }, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function useAdminTrain(trainId) {
  return useQuery({
    queryKey: ['admin', 'train', trainId],
    queryFn: ({ signal }) => adminApi.train(trainId, { signal }),
    enabled: Boolean(trainId),
  });
}

export function useAdminSchedules(date) {
  return useQuery({
    queryKey: ['admin', 'schedules', date],
    queryFn: ({ signal }) => adminApi.schedules({ date }, { signal }),
    enabled: Boolean(date),
    placeholderData: keepPreviousData,
  });
}

export function useAdminBookings({ page, status, search }) {
  return useQuery({
    queryKey: ['admin', 'bookings', page, status, search],
    queryFn: ({ signal }) => adminApi.bookings({ page, status, search }, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function useSystemHealth() {
  return useQuery({
    queryKey: ['admin', 'health'],
    queryFn: ({ signal }) => adminApi.health({ signal }),
    refetchInterval: 30_000,
  });
}

/** A mutation that toasts on success and refreshes the admin lists it affects. */
export function useAdminMutation(mutationFn, { success, invalidate = [] } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (data, variables) => {
      invalidate.forEach((key) => queryClient.invalidateQueries({ queryKey: ['admin', key] }));
      if (success) toast.success(typeof success === 'function' ? success(data, variables) : success);
    },
  });
}

/** Every station, sorted by code, for route pickers. */
export function useStationOptions() {
  const query = useAdminStations('', 1000);
  const stations = [...(query.data?.data ?? [])].sort((a, b) => a.code.localeCompare(b.code));
  return { ...query, stations };
}
