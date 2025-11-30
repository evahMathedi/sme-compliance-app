// src/app/components/dashboard/DashboardTimeline.tsx
"use client";

import { useDashboardTimeline } from "@/hooks/useDashboardTimeline";
import LoadingSpinner from "../ui/LoadingSpinner";
import ErrorBanner from "../ui/ErrorBanner";

export default function DashboardTimeline() {
  const { events, loading, error } = useDashboardTimeline();

  if (loading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-slate-950/40 shadow-sm p-6">
        <LoadingSpinner label="Loading compliance timeline..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <ErrorBanner
          tone="error"
          title="Timeline Error"
          message="Failed to load compliance timeline."
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-slate-950/40 shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-2 text-slate-100">
          Compliance Timeline (Next 30 Days)
        </h2>
        <p className="text-sm text-slate-400">
          No upcoming compliance events yet. Once you add projects, tasks and
          audits, they’ll appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-slate-950/40 shadow-sm p-6">
      <h2 className="text-xl font-semibold mb-4 text-slate-100">
        Compliance Timeline (Next 30 Days)
      </h2>

      <ul className="space-y-3">
        {events.map((e, idx) => (
          <li key={idx} className="flex items-start gap-3">
            <span className="text-xs font-semibold text-slate-400 w-20">
              {new Date(e.date).toLocaleDateString(undefined, {
                month: "short",
                day: "2-digit",
              })}
            </span>
            <div>
              <p className="text-sm text-slate-100">{e.label}</p>
              <p className="text-xs text-slate-500 uppercase tracking-wide mt-1">
                {e.type}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
