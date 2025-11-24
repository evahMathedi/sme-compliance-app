// src/hooks/useDashboardSummary.ts
"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuthFetch } from "@/lib/api/useAuthFetch";

export interface DashboardSummary {
  activeProjects: number;
  archivedProjects: number;
  tasksDueThisWeek: number;
  ongoingAudits: number;
  highRiskItems: number;
}

export function useDashboardSummary() {
  const authFetch = useAuthFetch();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch("/api/dashboard/summary");
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to load dashboard summary");
      }
      const data = (await res.json()) as DashboardSummary;
      setSummary(data);
    } catch (err) {
      console.error("Error loading dashboard summary:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load dashboard summary"
      );
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  return { summary, loading, error, reload: loadSummary };
}
