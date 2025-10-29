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
  initialUser?: AuthUser;
  initialExpiresIn?: number;
}

export function AuthProvider({
  children,
  initialUser,
  initialExpiresIn,
}: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(initialUser ?? null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!initialUser);

  const isAdmin = user?.role === "admin";
  const isManager = user?.role === "manager";
  const isUser = user?.role === "user";

  // -------------------------------------------------
  // Session and timing helpers
  // -------------------------------------------------
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelRefreshTimer = useCallback(() => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  }, []);

  const scheduleRebootstrap = useCallback(
    (expiresInSeconds: number) => {
      // Optional rebootstrap ahead of expiry (still useful)
      const bufferMs = 60_000;
      const totalMs = Math.max(0, expiresInSeconds * 1000 - bufferMs);
      const delayMs =
        expiresInSeconds <= 60
          ? Math.max(5_000, Math.floor(expiresInSeconds * 1000 * 0.9))
          : Math.max(5_000, totalMs);

      cancelRefreshTimer();
      refreshTimerRef.current = setTimeout(() => {
        void bootstrap(); // re-run bootstrap before expiry
      }, delayMs);
    },
    [] // eslint-disable-line react-hooks/exhaustive-deps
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
      if (expiresIn) scheduleRebootstrap(expiresIn);
    },
    [scheduleRebootstrap]
  );

  // -------------------------------------------------
  // Public API
  // -------------------------------------------------

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await authClient.login(email, password);
      setSession(res.user, res.accessToken, res.expiresIn);
    },
    [setSession]
  );

  const signup = useCallback(
    async (email: string, password: string, confirmPassword: string) => {
      await authClient.signup(email, password, confirmPassword);
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await authClient.logout();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const bootstrap = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await authClient.bootstrap();
      setSession(res.user, res.accessToken, res.expiresIn);
    } catch (err) {
      if (err instanceof AuthError && err.status === 401) {
        clearSession();
      } else {
        clearSession();
      }
    } finally {
      setIsLoading(false);
    }
  }, [clearSession, setSession]);

  // -------------------------------------------------
  // Initialization
  // -------------------------------------------------

  useEffect(() => {
    if (initialUser) {
      setIsLoading(false);
      if (typeof initialExpiresIn === "number" && initialExpiresIn > 0) {
        scheduleRebootstrap(initialExpiresIn);
      }
      return;
    }

    void bootstrap();
    return () => cancelRefreshTimer();
  }, [
    initialUser,
    initialExpiresIn,
    bootstrap,
    cancelRefreshTimer,
    scheduleRebootstrap,
  ]);

  const isAuthenticated = !!user && !isLoading;

  const value: AuthContextValue = useMemo(
    () => ({
      user,
      accessToken,
      isLoading,
      isAuthenticated,
      isAdmin,
      isManager,
      isUser,
      login,
      signup,
      logout,
      bootstrap,
    }),
    [
      user,
      accessToken,
      isLoading,
      isAuthenticated,
      isAdmin,
      isManager,
      isUser,
      login,
      signup,
      logout,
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
