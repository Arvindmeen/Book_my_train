import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { bookingApi } from './api';
import { statusInfo } from './status';

export function useSeats(scheduleId, { travelClass, fromSeq, toSeq }) {
  return useQuery({
    queryKey: ['seats', scheduleId, travelClass, fromSeq, toSeq],
    queryFn: ({ signal }) => bookingApi.seats(scheduleId, { travelClass, fromSeq, toSeq }, { signal }),
    enabled: Boolean(scheduleId && travelClass),
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });
}

export function useCreateBooking() {
  return useMutation({ mutationFn: bookingApi.create });
}

export function useVerifyPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, ...payment }) => bookingApi.verifyPayment(bookingId, payment),
    onSettled: (_data, _error, { bookingId }) => queryClient.invalidateQueries({ queryKey: ['booking', bookingId] }),
  });
}

const MAX_POLLS = 60; // 2 minutes at 2s

/**
 * A booking, polled every 2s while the saga is still working (payment → confirmation).
 * Polling stops at a final state, or after two minutes so an idle tab doesn't poll forever.
 */
export function useBooking(bookingId) {
  return useQuery({
    queryKey: ['booking', bookingId],
    queryFn: ({ signal }) => bookingApi.get(bookingId, { signal }),
    enabled: Boolean(bookingId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (!status || statusInfo(status).terminal) return false;
      // Awaiting payment can last minutes: check slowly in case it was paid elsewhere (webhook).
      if (status === 'PAYMENT_PENDING') return 10_000;
      return query.state.dataUpdateCount < MAX_POLLS ? 2000 : false;
    },
  });
}

const PAGE_SIZE = 20;

/** All of the traveller's bookings, 20 at a time ("Show more" loads the next page). */
export function useTrips() {
  return useInfiniteQuery({
    queryKey: ['trips'],
    queryFn: ({ pageParam, signal }) => bookingApi.list({ page: pageParam, limit: PAGE_SIZE }, { signal }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.pagination.page < last.pagination.totalPages ? last.pagination.page + 1 : undefined),
    select: (data) => data.pages.flatMap((page) => page.bookings),
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bookingApi.cancel,
    onSuccess: (_data, bookingId) => {
      queryClient.invalidateQueries({ queryKey: ['booking', bookingId] });
      queryClient.invalidateQueries({ queryKey: ['trips'] });
    },
  });
}

export function usePnrStatus(pnr) {
  return useQuery({
    queryKey: ['pnr', pnr],
    queryFn: ({ signal }) => bookingApi.pnr(pnr, { signal }),
    enabled: Boolean(pnr),
    retry: false,
    staleTime: 60_000,
  });
}
