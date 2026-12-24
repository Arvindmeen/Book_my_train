import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // Retry only transient failures; a 4xx will not fix itself.
      retry: (failureCount, error) => (error?.status ? error.status >= 500 && failureCount < 2 : failureCount < 2),
    },
    mutations: { retry: false },
  },
});
