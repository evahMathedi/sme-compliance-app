"use client";

import { useEffect, useState, type ReactNode } from "react";

// ==============================
// Global Security Panel
// ==============================

interface GlobalState {
  globalVersion: number;
  reason: string;
  updatedAt: string | null;
  updatedBy: string;
}

export function GlobalSecurityPanel() {
  const [state, setState] = useState<GlobalState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchState() {
      const res = await fetch("/api/admin/global-state");
      const data = (await res.json()) as GlobalState;
      setState(data);
      setLoading(false);
    }
    fetchState();
    const interval = setInterval(fetchState, 30000); // auto-refresh every 30s
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div>Loading security status...</div>;

  return (
    <div className="p-4 rounded-xl border bg-white shadow-sm">
      <h2 className="text-lg font-semibold mb-2">Global Session State</h2>
      <p className="text-sm text-gray-700">
        <strong>Version:</strong> {state?.globalVersion}
      </p>
      <p className="text-sm text-gray-700">
        <strong>Last Updated:</strong>{" "}
        {state?.updatedAt
          ? new Date(state.updatedAt).toLocaleString()
          : "Never"}
      </p>
      <p className="text-sm text-gray-700">
        <strong>Updated By:</strong> {state?.updatedBy}
      </p>
      <p className="text-sm text-gray-700">
        <strong>Reason:</strong> {state?.reason}
      </p>
    </div>
  );
}

// ==============================
// Security Overview Panel
// ==============================
interface SecurityOverview {
  globalVersion: number;
  reason: string;
  updatedAt: string | null;
  updatedBy: string;
  activeSessions: number;
  recentLogins: number;
  rateLimited: number;
  roleChanges: number;
  recentEvents: AuditEvent[];
}

interface AuditEvent {
  action: string;
  details: Record<string, unknown> | null;
  created_at: string;
}

export function SecurityOverviewPanel() {
  const [data, setData] = useState<SecurityOverview | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const res = await fetch("/api/admin/security-overview");
      const json = (await res.json()) as SecurityOverview;
      setData(json);
    } catch (err) {
      console.error("Failed to load security overview:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000); // auto-refresh every 30s
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div>Loading security overview...</div>;
  if (!data) return <div>Error loading data.</div>;

  return (
    <div className="p-4 bg-white rounded-xl border shadow-sm mb-6">
      <h2 className="text-lg font-semibold mb-3">Security Overview</h2>

      {/* ---- Stats Section ---- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card title="Global Token Version" value={data.globalVersion} />
        <Card title="Active Sessions" value={data.activeSessions} />
        <Card title="Recent Logins (24h)" value={data.recentLogins} />
        <Card title="Rate Limited (24h)" value={data.rateLimited} />
        <Card title="Role Changes (24h)" value={data.roleChanges} />
      </div>

      {/* ---- Global State Info ---- */}
      <div className="mt-4 text-sm text-gray-600">
        <p>
          <strong>Last Updated:</strong>{" "}
          {data.updatedAt ? new Date(data.updatedAt).toLocaleString() : "Never"}
        </p>
        <p>
          <strong>Updated By:</strong> {data.updatedBy}
        </p>
        <p>
          <strong>Reason:</strong> {data.reason}
        </p>
      </div>

      {/* ---- Audit Feed ---- */}
      <div className="mt-6 border-t pt-3">
        <h3 className="text-sm font-semibold mb-2 text-gray-700">
          Recent Security Events
        </h3>
        {data.recentEvents?.length ? (
          <ul className="space-y-1 text-xs text-gray-600">
            {data.recentEvents.map((e) => (
              <li
                key={e.created_at}
                className="flex justify-between items-start border-b border-gray-100 pb-1"
              >
                <span>
                  <strong>{e.action}</strong>{" "}
                  {e.details ? (
                    <code className="text-gray-500">
                      {JSON.stringify(e.details)}
                    </code>
                  ) : null}
                </span>
                <span className="text-gray-400 ml-2">
                  {new Date(e.created_at).toLocaleTimeString()}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-gray-500">No recent security events.</p>
        )}
      </div>
    </div>
  );
}

function Card({ title, value }: { title: string; value: ReactNode }) {
  return (
    <div className="p-4 bg-gray-50 rounded-lg border text-center">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </div>
  );
}

// ==============================
// Revoke All Sessions Button
// ==============================

export function RevokeAllSessionsButton() {
  const [isLoading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleRevoke() {
    if (!confirm("This will log out ALL users immediately. Continue?")) return;
    setLoading(true);
    setMessage(null);

    try {
      const reason = prompt(
        "Enter a reason for the revocation:",
        "Security event"
      );
      const res = await fetch("/api/admin/revoke-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });

      const data = (await res.json()) as { newVersion: number; error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to revoke sessions");

      setMessage(`✅ All sessions invalidated (version ${data.newVersion})`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error revoking sessions";
      setMessage(`❌ ${message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6">
      <button
        onClick={handleRevoke}
        disabled={isLoading}
        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
      >
        {isLoading ? "Revoking..." : "Revoke All Sessions"}
      </button>
      {message && <p className="mt-2 text-sm text-gray-700">{message}</p>}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <SecurityOverviewPanel />
      <GlobalSecurityPanel />
      <RevokeAllSessionsButton />
    </div>
  );
}




