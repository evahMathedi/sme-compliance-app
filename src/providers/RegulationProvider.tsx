"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
  useCallback,
} from "react";
import type { Regulation } from "@/types/regulation";
import { useAuthFetch } from "@/lib/api/useAuthFetch";
import { useAuth } from "./AuthProvider";

interface RegulationContextValue {
  regulations: Regulation[];
  loading: boolean;
  error: string | null;
  getRegulations: () => Promise<void>;
  getById: (id: string | null | undefined) => Regulation | undefined;
}

const RegulationContext = createContext<RegulationContextValue | undefined>(
  undefined
);

export function RegulationProvider({ children }: { children: ReactNode }) {
  const [regulations, setRegulations] = useState<Regulation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated, isLoading } = useAuth();

  const authFetch = useAuthFetch();

  /* -----------------------------------------
   * Fetch All Regulations
   * --------------------------------------- */
  const getRegulations = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await authFetch("/api/regulations");
      const json = await res.json();

      if (!res.ok)
        throw new Error(json?.error || "Failed to fetch regulations");

      setRegulations(json.regulations ?? []);
    } catch (err) {
      console.error("getRegulations failed:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load regulations"
      );
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  /* -----------------------------------------
   * Lookup helper (ID → object)
   * --------------------------------------- */
  const getById = useCallback(
    (id: string | null | undefined) => regulations.find((r) => r.id === id),
    [regulations]
  );

  /* -----------------------------------------
   * Bootstrap on mount
   * --------------------------------------- */
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      void getRegulations();
    }
  }, [isAuthenticated, isLoading, getRegulations]);

  const value = useMemo(
    () => ({
      regulations,
      loading,
      error,
      getRegulations,
      getById,
    }),
    [regulations, loading, error, getRegulations, getById]
  );

  return (
    <RegulationContext.Provider value={value}>
      {children}
    </RegulationContext.Provider>
  );
}

export function useRegulations(): RegulationContextValue {
  const ctx = useContext(RegulationContext);
  if (!ctx) {
    throw new Error("useRegulations must be used inside RegulationProvider");
  }
  return ctx;
}
