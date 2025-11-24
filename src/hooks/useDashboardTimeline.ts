// src/hooks/useDashboardTimeline.ts
"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuthFetch } from "@/lib/api/useAuthFetch";

export interface TimelineEvent {
  date: string; // ISO date
  label: string;
  type: "audit" | "risk" | "policy" | "task" | string;
}

interface TimelineResponse {
  events: TimelineEvent[];
}

export function useDashboardTimeline() {
  const authFetch = useAuthFetch();
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch("/api/dashboard/timeline");
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to load timeline");
      }
      const data = (await res.json()) as TimelineResponse;
      setEvents(data.events || []);
    } catch (err) {
      console.error("Error loading timeline:", err);
      setError(err instanceof Error ? err.message : "Failed to load timeline");
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  return { events, loading, error, reload: loadEvents };
}
