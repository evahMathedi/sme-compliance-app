// src/lib/api/useAuthFetch.ts
"use client";

import { useCallback } from "react";
import { useAuth } from "@/providers/AuthProvider";

export type AuthFetch = (
  input: RequestInfo | URL,
  init?: RequestInit
) => Promise<Response>;

export function useAuthFetch(): AuthFetch {
  const { getAccessToken, bootstrap, clearSession } = useAuth();

  return useCallback(
    async (input: RequestInfo | URL, init: RequestInit = {}) => {
      const attempt = async (t: string | null) =>
        fetch(input, {
          ...init,
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            ...(init.headers || {}),
            ...(t ? { Authorization: `Bearer ${t}` } : {}),
          },
        });

      const token = getAccessToken();

      // ✅ Always try with current token first
      let res = await attempt(token);
      if (res.status !== 401) return res;

      // ✅ On 401, bootstrap and retry ONCE
      console.log("⚠️ Got 401, attempting refresh...");
      try {
        await bootstrap();
        const fresh = getAccessToken();

        if (!fresh) {
          console.error("❌ Bootstrap didn't provide token");
          clearSession?.();
          throw new Error("Authentication failed");
        }

        res = await attempt(fresh);

        if (res.status === 401) {
          console.error("❌ Still 401 after refresh");
          clearSession?.();
        }

        return res;
      } catch (e) {
        console.error("❌ Refresh error:", e);
        clearSession?.();
        throw e;
      }
    },
    [getAccessToken, bootstrap, clearSession]
  );
}
