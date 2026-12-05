import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/api/api.error";

const shouldRetryQuery = (failureCount: number, error: Error): boolean => {
  if (error instanceof ApiError && error.statusCode !== null) {
    return error.statusCode >= 500 && failureCount < 1;
  }

  return failureCount < 1;
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60 * 1_000,
      retry: shouldRetryQuery,
    },
    mutations: {
      retry: false,
    },
  },
});
