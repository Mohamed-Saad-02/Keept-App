import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1, // Standard retry for network requests
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes cache lifetime
    },
  },
});

export default queryClient;
