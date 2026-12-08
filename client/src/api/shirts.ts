import type { Paginated, Shirt, ShirtInput, ShirtListParams } from "../types";
import { apiFetch } from "./client";

function toQueryString(params: ShirtListParams): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  }
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export function listShirts(params: ShirtListParams) {
  return apiFetch<Paginated<Shirt>>(`/api/shirts${toQueryString(params)}`);
}

export function getShirt(id: string) {
  return apiFetch<Shirt>(`/api/shirts/${encodeURIComponent(id)}`);
}

export function createShirt(input: ShirtInput) {
  return apiFetch<Shirt>("/api/shirts", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/** PUT: replaces the whole shirt (used by the edit form). */
export function replaceShirt(id: string, input: ShirtInput) {
  return apiFetch<Shirt>(`/api/shirts/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

/** PATCH: updates only some fields (used for the quick status change). */
export function patchShirt(id: string, input: Partial<ShirtInput>) {
  return apiFetch<Shirt>(`/api/shirts/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteShirt(id: string) {
  return apiFetch<void>(`/api/shirts/${encodeURIComponent(id)}`, { method: "DELETE" });
}
