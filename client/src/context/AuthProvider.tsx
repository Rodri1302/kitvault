import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  fetchSession,
  registerAccount,
  signInWithCredentials,
  signOut as signOutRequest,
  startGitHubSignIn,
} from "../api/auth";
import { setUnauthorizedHandler } from "../api/client";
import type { RegisterInput, Session } from "../types";
import { AuthContext, type AuthContextValue, type AuthStatus } from "./auth-context";

/**
 * Keeps the Auth.js session on the client.
 * The session itself lives in an http-only cookie set by the server;
 * here we only read /auth/session to know who is signed in.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const refresh = useCallback(async () => {
    try {
      const current = await fetchSession();
      setSession(current);
      setStatus(current ? "authenticated" : "unauthenticated");
    } catch {
      setSession(null);
      setStatus("unauthenticated");
    }
  }, []);

  // Load the session once when the app starts.
  useEffect(() => {
    void refresh();
  }, [refresh]);

  // If any API call returns 401, the session is gone: go back to sign-in.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setSession(null);
      setStatus("unauthenticated");
      queryClient.clear();
    });
    return () => setUnauthorizedHandler(null);
  }, [queryClient]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      await signInWithCredentials(email, password);
      queryClient.clear();
      await refresh();
    },
    [queryClient, refresh],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      await registerAccount(input);
      await signIn(input.email, input.password);
    },
    [signIn],
  );

  const signOut = useCallback(async () => {
    await signOutRequest();
    queryClient.clear();
    setSession(null);
    setStatus("unauthenticated");
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user: session?.user ?? null,
      signIn,
      signInWithGitHub: () => startGitHubSignIn(),
      register,
      signOut,
      refresh,
    }),
    [status, session, signIn, register, signOut, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
