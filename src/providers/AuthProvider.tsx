// /app/providers/AuthProvider.tsx
"use client";

import React, {
  createContext,
  useState,
  useEffect,
  useMemo,
  useContext,
  useRef,
  useCallback,
  ReactNode,
} from "react";
import type { AuthUser, AuthContextValue } from "@/lib/auth/auth.types";
import * as authClient from "@/lib/auth/authClient";
import { AuthError } from "@/lib/auth/authClient";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Keep a single refresh timer; always clear before scheduling a new one
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshFnRef = useRef<(() => Promise<void>) | null>(null);

  const cancelRefreshTimer = useCallback(() => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  }, []);

  const scheduleRefresh = useCallback(
    (expiresInSeconds: number) => {
      // Refresh a little early to avoid edge races
      const bufferMs = 60_000; // 60s head-start
      const totalMs = Math.max(0, expiresInSeconds * 1000 - bufferMs);

      // If token is very short-lived, fallback to 90% of lifetime (min 5s)
      const delayMs =
        expiresInSeconds <= 60
          ? Math.max(5_000, Math.floor(expiresInSeconds * 1000 * 0.9))
          : Math.max(5_000, totalMs);

      cancelRefreshTimer();
      refreshTimerRef.current = setTimeout(() => {
        // Fire and forget; internal refresh handles errors and 401
        void refreshFnRef.current?.();
      }, delayMs);
    },
    [cancelRefreshTimer]
  );

  const clearSession = useCallback(() => {
    cancelRefreshTimer();
    setUser(null);
    setAccessToken(null);
  }, [cancelRefreshTimer]);

  const setSession = useCallback(
    (nextUser: AuthUser, token: string, expiresIn: number) => {
      setUser(nextUser);
      setAccessToken(token);
      scheduleRefresh(expiresIn);
    },
    [scheduleRefresh]
  );

  // ---------- Public API methods (wired to authClient) ----------

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await authClient.login(email, password);
      setSession(res.user, res.accessToken, res.expiresIn);
    },
    [setSession]
  );

  const signup = useCallback(async (email: string, password: string) => {
    // This does NOT authenticate. UI should show res.message and possibly redirect.
    await authClient.signup(email, password);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authClient.logout();
    } finally {
      // Always clear local session, even if network hiccups
      clearSession();
    }
  }, [clearSession]);

  const doRefresh = useCallback(async () => {
    try {
      const res = await authClient.refresh();
      setSession(res.user, res.accessToken, res.expiresIn);
    } catch (err) {
      if (err instanceof AuthError && err.status === 401) {
        // Refresh cookie is gone/invalid → log out silently
        clearSession();
        return;
      }
      // Bubble unexpected errors so UI can decide what to do
      throw err;
    }
  }, [clearSession, setSession]);

  useEffect(() => {
    refreshFnRef.current = doRefresh;
    return () => {
      refreshFnRef.current = null;
    };
  }, [doRefresh]);

  const bootstrap = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await authClient.bootstrap();
      setSession(res.user, res.accessToken, res.expiresIn);
    } catch (err) {
      if (err instanceof AuthError && err.status === 401) {
        // No valid session; ensure clean slate
        clearSession();
      } else {
        // Optional: log unexpected bootstrap errors
        // console.error("bootstrap error", err)
        clearSession();
      }
    } finally {
      setIsLoading(false);
    }
  }, [clearSession, setSession]);

  // Initial bootstrap on mount
  useEffect(() => {
    void bootstrap();
    // Clean up any pending timer when provider unmounts (rare, but correct)
    return () => cancelRefreshTimer();
  }, [bootstrap, cancelRefreshTimer]);

  const isAuthenticated = !!user && !isLoading;

  const value: AuthContextValue = useMemo(
    () => ({
      user,
      accessToken,
      isLoading,
      isAuthenticated,
      login,
      signup,
      logout,
      refresh: doRefresh,
      bootstrap,
    }),
    [
      user,
      accessToken,
      isLoading,
      isAuthenticated,
      login,
      signup,
      logout,
      doRefresh,
      bootstrap,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Single public API surface
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
