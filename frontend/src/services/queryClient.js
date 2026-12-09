import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        const status = error?.response?.status;
        const isNetworkFailure =
          !error?.response && !['ECONNABORTED', 'ERR_CANCELED'].includes(error?.code);
        const isTransientStatus = status === 408 || status === 429 || status >= 500;

        return failureCount < 2 && (isNetworkFailure || isTransientStatus);
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000),
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60,
    },
  },
});
