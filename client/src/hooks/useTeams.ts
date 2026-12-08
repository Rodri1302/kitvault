import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createTeam, listTeams } from "../api/teams";
import type { Team, TeamInput } from "../types";

const teamsKey = ["teams"] as const;

export function useTeams() {
  return useQuery({
    queryKey: teamsKey,
    queryFn: listTeams,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateTeam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TeamInput) => createTeam(input),
    onSuccess: (team) => {
      queryClient.setQueryData<Team[]>(teamsKey, (old) =>
        [...(old ?? []), team].sort((a, b) => a.name.localeCompare(b.name)),
      );
    },
  });
}
