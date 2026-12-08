import { useQuery } from "@tanstack/react-query";
import { fetchProviders } from "../api/auth";

/** Sign-in providers enabled on the server (GitHub only appears if configured). */
export function useProviders() {
  return useQuery({
    queryKey: ["auth-providers"],
    queryFn: fetchProviders,
    staleTime: Infinity,
    retry: false,
  });
}
