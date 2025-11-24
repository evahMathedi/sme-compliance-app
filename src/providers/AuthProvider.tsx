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
import { usePathname, useRouter } from "next/navigation";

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
  // ---------------------------
  // State
  // ---------------------------
  const [user, setUserState] = useState<AuthUser | null>(initialUser ?? null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!initialUser);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  const pathname = usePathname();
  const router = useRouter();
  const isPublic =
    pathname === "/" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/verify-email");

  const isAdmin = user?.role === "admin";
  const isManager = user?.role === "manager";
  const isUser = user?.role === "user";

  // ---------------------------
  // Session + Timer Management
  // ---------------------------
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const accessTokenRef = useRef<string | null>(null);
  const isBootstrappingRef = useRef<boolean>(false);

  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  const getAccessToken = useCallback(() => accessTokenRef.current, []);

  const cancelRefreshTimer = useCallback(() => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  }, []);

  const clearSession = useCallback(() => {
    cancelRefreshTimer();
    setUserState(null);
    setAccessToken(null);
    sessionStorage.removeItem("auth-bootstrap");
  }, [cancelRefreshTimer]);

  const setSession = useCallback(
    (nextUser: AuthUser, token: string, expiresIn: number) => {
      setUserState(nextUser);
      setAccessToken(token);

      // Cache with expiry timestamp for better validation
      sessionStorage.setItem(
        "auth-bootstrap",
        JSON.stringify({
          user: nextUser,
          accessToken: token,
          expiresIn,
          timestamp: Date.now(),
        })
      );

      if (expiresIn) scheduleRebootstrap(expiresIn);
    },
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // ---------------------------
  // Direct user update helper (for login)
  // ---------------------------
  const setUserDirect = useCallback((nextUser: AuthUser) => {
    setUserState(nextUser);
    setIsLoading(false);
  }, []);

  // ---------------------------
  // Proactive Token Refresh Logic
  // ---------------------------
  const scheduleRebootstrap = useCallback(
    (expiresInSeconds: number) => {
      cancelRefreshTimer();

      // ✅ FIX: Refresh earlier and more reliably
      // For 15-min tokens: refresh at 12 minutes (80% of lifetime)
      // For shorter tokens: refresh at 50% of lifetime
      const refreshAt =
        expiresInSeconds > 180
          ? expiresInSeconds * 0.8 // 80% for longer tokens
          : expiresInSeconds * 0.5; // 50% for shorter tokens

      const delayMs = Math.max(5_000, Math.floor(refreshAt * 1000));

      console.log(
        `⏰ Scheduling refresh in ${Math.floor(delayMs / 1000)}s (token expires in ${expiresInSeconds}s)`
      );

      refreshTimerRef.current = setTimeout(() => {
        console.log("⏰ Timer fired - calling bootstrap");
        void bootstrap();
      }, delayMs);
    },
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // ---------------------------
  // Public Methods
  // ---------------------------
  const login = useCallback(
    async (email: string, password: string) => {
      const res = await authClient.login(email, password);
      setSession(res.user, res.accessToken, res.expiresIn);
      return res;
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
      setIsLoggingOut(true);
      await authClient.logout();
      clearSession();
      await new Promise((resolve) => setTimeout(resolve, 100));
      router.push("/login");
    } catch (err) {
      console.error("Logout error:", err);
      clearSession();
      router.push("/login");
    }
  }, [clearSession, router]);

  // ---------------------------
  // Bootstrap (with improved caching)
  // ---------------------------
  const bootstrap = useCallback(async () => {
    // ✅ FIX: Prevent concurrent bootstrap calls
    if (isBootstrappingRef.current) {
      console.log("⚡ bootstrap(): already in progress, skipping");
      return;
    }

    isBootstrappingRef.current = true;
    setIsLoading(true);

    try {
      // ✅ FIX: Better cache validation
      const cached = sessionStorage.getItem("auth-bootstrap");
      if (cached) {
        try {
          const { user, accessToken, expiresIn, timestamp } =
            JSON.parse(cached);
          const age = Date.now() - timestamp;
          const ttl = expiresIn * 1000;

          // Only use cache if less than 80% expired
          if (age < ttl * 0.8 && user && accessToken) {
            setSession(user, accessToken, expiresIn);
            setIsLoading(false);
            isBootstrappingRef.current = false;
            console.log("⚡ bootstrap(): using cached session");
            return;
          } else {
            console.log(
              "⚡ bootstrap(): cache expired or close to expiry, refreshing"
            );
          }
        } catch (e) {
          console.warn("Cache parse error:", e);
          sessionStorage.removeItem("auth-bootstrap");
        }
      }

      // ✅ FIX: Don't check for cookies - they're HttpOnly!
      // The browser will automatically send them with the request.
      // Just try to bootstrap and let the server respond with 401 if cookies are missing.

      console.log("⚡ bootstrap(): calling API");
      const res = await authClient.bootstrap();

      sessionStorage.setItem(
        "auth-bootstrap",
        JSON.stringify({
          user: res.user,
          accessToken: res.accessToken,
          expiresIn: res.expiresIn,
          timestamp: Date.now(),
        })
      );

      setSession(res.user, res.accessToken, res.expiresIn);
      console.log("✅ bootstrap(): success");
    } catch (err) {
      console.error("❌ bootstrap() failed:", err);

      if (err instanceof AuthError && err.status === 401) {
        clearSession();
        // Only redirect if not on public route
        if (!isPublic) {
          router.push("/login");
        }
      }
    } finally {
      setIsLoading(false);
      isBootstrappingRef.current = false;
    }
  }, [setSession, clearSession, isPublic, router]);

  // ---------------------------
  // Initialization
  // ---------------------------
  useEffect(() => {
    if (initialUser) {
      setIsLoading(false);
      if (typeof initialExpiresIn === "number" && initialExpiresIn > 0) {
        scheduleRebootstrap(initialExpiresIn);
      }
      return;
    }

    if (isPublic) {
      setIsLoading(false);
      return;
    }

    const hasCookies =
      typeof document !== "undefined" &&
      document.cookie.includes("refresh_token=");

    if (!hasCookies) {
      setIsLoading(false);
      return;
    }

    void bootstrap();
    return () => cancelRefreshTimer();
  }, [initialUser, initialExpiresIn, isPublic]);

  // Reset loggingOut flag
  useEffect(() => {
    if (isLoggingOut && pathname === "/login") {
      const timer = setTimeout(() => {
        setIsLoggingOut(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isLoggingOut, pathname]);

  // ---------------------------
  // Proactive Refresh on Tab Focus
  // ---------------------------
  useEffect(() => {
    function onFocus() {
      const cached = sessionStorage.getItem("auth-bootstrap");
      if (!cached) return;

      try {
        const { expiresIn, timestamp } = JSON.parse(cached);
        const ageMs = Date.now() - timestamp;
        const ttlMs = expiresIn * 1000;
        const remainingMs = ttlMs - ageMs;

        // ✅ FIX: Refresh if less than 20% time remaining
        if (remainingMs < ttlMs * 0.2) {
          console.log("⚡ Tab focus: token close to expiry, refreshing");
          void bootstrap();
        }
      } catch {}
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") onFocus();
    };

    window.addEventListener("focus", onFocus);
    window.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [bootstrap]);

  // ---------------------------
  // Context Value
  // ---------------------------
  const isAuthenticated = !!user && !isLoading;

  const value: AuthContextValue = useMemo(
    () => ({
      user,
      accessToken,
      isLoading,
      isLoggingOut,
      isAuthenticated,
      isAdmin,
      isManager,
      isUser,
      login,
      signup,
      logout,
      bootstrap,
      getAccessToken,
      clearSession,
      setUser: setUserDirect,
    }),
    [
      user,
      accessToken,
      isLoading,
      isLoggingOut,
      isAuthenticated,
      isAdmin,
      isManager,
      isUser,
      login,
      signup,
      logout,
      bootstrap,
      getAccessToken,
      clearSession,
      setUserDirect,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
