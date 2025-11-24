import { useEffect, useState } from "react";
import { useAuthFetch } from "@/lib/api/useAuthFetch";

interface SecurityGlobalState {
  global_version: number;
  reason: string | null;
  updated_at: string | null;
  updated_by: string | null;
  updated_by_email: string | null;
}

interface AuditLogEntry {
  action: string;
  details: Record<string, unknown> | null;
  created_at: string;
  ip_address: string | null;
  user_agent: string | null;
}

export interface SecurityState {
  global: SecurityGlobalState | null;
  audits: AuditLogEntry[];
}

const REFRESH_INTERVAL_MS = 30_000;

export function useSecurityState() {
  const [data, setData] = useState<SecurityState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const authFetch = useAuthFetch();

  useEffect(() => {
    let isActive = true;

    async function fetchState() {
      try {
        const res = await authFetch("/api/admin/security-state");
        const json = (await res.json()) as SecurityState & {
          error?: string;
        };

        if (!res.ok) {
          throw new Error(json.error || "Failed to load state");
        }

        if (isActive) {
          setData(json);
          setError(null);
        }
      } catch (err: unknown) {
        if (isActive) {
          const message =
            err instanceof Error ? err.message : "Unexpected error occurred";
          setError(message);
          setData(null);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    fetchState();
    const interval = setInterval(fetchState, REFRESH_INTERVAL_MS);

    return () => {
      isActive = false;
      clearInterval(interval);
    };
  }, [authFetch]);

  return { data, loading, error };
}
