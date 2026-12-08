import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createShirt,
  deleteShirt,
  getShirt,
  listShirts,
  patchShirt,
  replaceShirt,
} from "../api/shirts";
import type { Shirt, ShirtInput, ShirtListParams, ShirtStatus } from "../types";

/** Query keys in one place so cache invalidation stays consistent. */
export const shirtKeys = {
  all: ["shirts"] as const,
  lists: () => [...shirtKeys.all, "list"] as const,
  list: (params: ShirtListParams) => [...shirtKeys.lists(), params] as const,
  details: () => [...shirtKeys.all, "detail"] as const,
  detail: (id: string) => [...shirtKeys.details(), id] as const,
};

export function useShirtList(params: ShirtListParams) {
  return useQuery({
    queryKey: shirtKeys.list(params),
    queryFn: () => listShirts(params),
    // Keep showing the previous page while the next one loads (no flicker).
    placeholderData: keepPreviousData,
  });
}

export function useShirt(id: string | undefined) {
  return useQuery({
    queryKey: shirtKeys.detail(id ?? ""),
    queryFn: () => getShirt(id as string),
    enabled: Boolean(id),
  });
}

export function useCreateShirt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ShirtInput) => createShirt(input),
    onSuccess: (shirt) => {
      queryClient.setQueryData(shirtKeys.detail(shirt.id), shirt);
      return queryClient.invalidateQueries({ queryKey: shirtKeys.lists() });
    },
  });
}

export function useReplaceShirt(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ShirtInput) => replaceShirt(id, input),
    onSuccess: (shirt) => {
      queryClient.setQueryData(shirtKeys.detail(shirt.id), shirt);
      return queryClient.invalidateQueries({ queryKey: shirtKeys.lists() });
    },
  });
}

/**
 * Quick status change with an optimistic update:
 * the UI changes immediately and rolls back if the request fails.
 */
export function useUpdateShirtStatus(id: string) {
  const queryClient = useQueryClient();
  const key = shirtKeys.detail(id);

  return useMutation({
    mutationFn: (status: ShirtStatus) => patchShirt(id, { status }),
    onMutate: async (status) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Shirt>(key);
      if (previous) {
        queryClient.setQueryData<Shirt>(key, { ...previous, status });
      }
      return { previous };
    },
    onError: (_error, _status, context) => {
      if (context?.previous) {
        queryClient.setQueryData(key, context.previous);
      }
    },
    onSuccess: (shirt) => {
      queryClient.setQueryData(key, shirt);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: shirtKeys.lists() }),
  });
}

export function useDeleteShirt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteShirt(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: shirtKeys.lists() }),
  });
}
