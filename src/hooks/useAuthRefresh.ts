"use client";
import { useEffect, useRef, useState } from "react";
import { bootstrap } from "@/lib/auth/authClient";
import { usePathname, useRouter } from "next/navigation";

/**
 * Keeps user session alive via /api/auth/bootstrap and tracks remaining time.
 * Non-fatal on failures to avoid logout/redirect flicker.
 */
export function useAuthRefresh() {
  const router = useRouter();
  const pathname = usePathname();

  const [expiresIn, setExpiresIn] = useState<number | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const isPublic =
      pathname === "/" ||
      pathname.startsWith("/login") ||
      pathname.startsWith("/signup") ||
      pathname.startsWith("/forgot-password") ||
      pathname.startsWith("/verify-email");
    if (isPublic) return;

    async function refreshLoop() {
      try {
        // Do not attempt refresh if we do not have a refresh cookie yet
        const hasCookies =
          typeof document !== "undefined" &&
          document.cookie.includes("refresh_token=");
        if (!hasCookies) return;

        const res = await bootstrap();
        // console for dev visibility only
        console.log("token auto-refreshed:", res.user.email);
        setExpiresIn(res.expiresIn);
        setLastRefreshed(Date.now());
      } catch (err) {
        // Do not force logout on intermittent failures; try again later
        console.warn("token refresh failed (non-fatal):", err);
      }
    }

    // Kick off immediately, then on interval
    refreshLoop();
    const refreshInterval =
      process.env.NODE_ENV === "development" ? 45_000 : 12 * 60 * 1000;
    intervalRef.current = setInterval(refreshLoop, refreshInterval);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [router, pathname]);

  // Derived countdown (purely UI)
  const [remaining, setRemaining] = useState<number>(0);

  useEffect(() => {
    if (!expiresIn || !lastRefreshed) return;
    const end = lastRefreshed + expiresIn * 1000;
    const timer = setInterval(() => {
      const diff = Math.max(0, Math.floor((end - Date.now()) / 1000));
      setRemaining(diff);
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresIn, lastRefreshed]);

  return { remaining };
}
