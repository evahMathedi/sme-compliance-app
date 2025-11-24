// src/app/components/dashboard/DashboardMetrics.tsx
"use client";

import { useProjectContext } from "@/providers/ProjectProvider";

export default function DashboardMetrics() {
  const { activeCount, archivedCount, loading } = useProjectContext();

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <MetricSkeleton />
        <MetricSkeleton />
        <MetricSkeleton />
        <MetricSkeleton />
        <MetricSkeleton />
      </div>
    );
  }

  // Your existing labels
  const metrics = [
    { label: "Active Projects", value: activeCount },
    { label: "Archived Projects", value: archivedCount },
    { label: "Tasks Due This Week", value: 0 }, // coming soon
    { label: "Ongoing Audits", value: 0 }, // coming soon
    { label: "High-Risk Items", value: 0 }, // coming soon
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {metrics.map((m) => (
        <div
          key={m.label}
          className="bg-white shadow-sm border rounded-lg p-4 text-center"
        >
          <p className="text-2xl font-bold text-slate-800">{m.value}</p>
          <p className="text-xs text-slate-500 mt-1">{m.label}</p>
        </div>
      ))}
    </div>
  );
}

function MetricSkeleton() {
  return (
    <div className="bg-white shadow-sm border rounded-lg p-4 text-center animate-pulse">
      <div className="h-6 bg-slate-200 rounded mb-2"></div>
      <div className="h-4 bg-slate-200 rounded w-1/2 mx-auto"></div>
    </div>
  );
}
