"use client";

import { useState, useEffect } from "react";

export interface ProjectActivityItem {
  id: string;
  project_id: string;
  user_id: string;
  event_type: string;
  message: string;
  details: Record<string, unknown> | null;
  created_at: string;
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return "Failed to load activity";
}

export function useProjectActivity(projectId: string | null) {
  const [activity, setActivity] = useState<ProjectActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId) return;

    let cancelled = false;

    async function fetchActivity() {
      setLoading(true);

      try {
        const res = await fetch(`/api/projects/${projectId}/activity`, {
          credentials: "include",
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || "Failed to load activity");
        }

        const json = await res.json();
        if (!cancelled) {
          setActivity(json.activity ?? []);
          setError(null);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchActivity();

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  return {
    activity,
    loading,
    error,
  };
}
