import type { Team, TeamInput } from "../types";
import { apiFetch } from "./client";

export function listTeams() {
  return apiFetch<Team[]>("/api/teams");
}

export function createTeam(input: TeamInput) {
  return apiFetch<Team>("/api/teams", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
