/**
 * Thin client for the Auth.js endpoints exposed by the Express server under /auth.
 * Auth.js protects sign-in and sign-out with a CSRF token (double-submit cookie),
 * so we always fetch /auth/csrf first.
 */
import type { RegisterInput, Session } from "../types";
import { API_URL, ApiError, apiFetch } from "./client";

const AUTH_URL = `${API_URL}/auth`;

async function authFetch(path: string, init: RequestInit = {}) {
  try {
    return await fetch(`${AUTH_URL}${path}`, { ...init, credentials: "include" });
  } catch {
    throw new ApiError("Cannot reach the server. Is the API running?", 0);
  }
}

async function getCsrfToken(): Promise<string> {
  const response = await authFetch("/csrf");
  const data = (await response.json()) as { csrfToken: string };
  return data.csrfToken;
}

/** Current session, or null when the user is not signed in. */
export async function fetchSession(): Promise<Session | null> {
  const response = await authFetch("/session");
  if (!response.ok) return null;
  const data = (await response.json().catch(() => null)) as Session | null;
  return data?.user ? data : null;
}

/** Providers configured on the server, e.g. { credentials: {...}, github: {...} } */
export async function fetchProviders(): Promise<Record<string, { id: string; name: string }>> {
  const response = await authFetch("/providers");
  if (!response.ok) return {};
  return (await response.json()) as Record<string, { id: string; name: string }>;
}

export async function signInWithCredentials(email: string, password: string): Promise<void> {
  const csrfToken = await getCsrfToken();
  const response = await authFetch("/callback/credentials", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      // Ask Auth.js to answer with JSON { url } instead of a 302 redirect.
      "X-Auth-Return-Redirect": "1",
    },
    body: new URLSearchParams({ csrfToken, email, password, callbackUrl: window.location.origin }),
  });

  const data = (await response.json().catch(() => null)) as { url?: string } | null;
  const error = data?.url ? new URL(data.url).searchParams.get("error") : null;

  if (error === "CredentialsSignin") {
    throw new ApiError("Wrong email or password", 401);
  }
  if (!response.ok || error) {
    throw new ApiError("Could not sign in. Please try again.", response.status);
  }
}

/** OAuth needs a full-page redirect, so we submit a real form to Auth.js. */
export async function startGitHubSignIn(callbackPath = "/shirts"): Promise<void> {
  const csrfToken = await getCsrfToken();
  const form = document.createElement("form");
  form.method = "POST";
  form.action = `${AUTH_URL}/signin/github`;
  const fields = { csrfToken, callbackUrl: `${window.location.origin}${callbackPath}` };
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}

export async function signOut(): Promise<void> {
  const csrfToken = await getCsrfToken();
  await authFetch("/signout", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-Auth-Return-Redirect": "1",
    },
    body: new URLSearchParams({ csrfToken, callbackUrl: window.location.origin }),
  });
}

/** Account creation lives in our own REST API (Auth.js does not handle sign-up). */
export function registerAccount(input: RegisterInput) {
  return apiFetch<{ id: string; name: string; email: string }>("/api/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
