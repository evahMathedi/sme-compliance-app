// src/app/components/dashboard/DashboardComplianceChart.tsx
"use client";

import { useProjectContext } from "@/providers/ProjectProvider";

export default function DashboardComplianceChart() {
  const { activeCount, archivedCount, loading } = useProjectContext();

  if (loading) {
    return <ChartSkeleton />;
  }

  const items = [
    { label: "Active", value: activeCount },
    { label: "Archived", value: archivedCount },
    { label: "Tasks", value: 0 },
    { label: "Audits", value: 0 },
    { label: "High Risk", value: 0 },
  ];

  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-sm shadow-slate-950/40 p-6">
      <h2 className="text-xl font-semibold mb-4 text-slate-100">
        Compliance Overview
      </h2>

      <div className="flex items-end gap-4 h-40">
        {items.map((item) => {
          const height = (item.value / max) * 100;

          return (
            <div key={item.label} className="flex flex-col items-center flex-1">
              <div
                className="
                  w-8 rounded-t
                  bg-slate-700
                  group-hover:bg-slate-600
                  transition-all shadow-sm shadow-slate-950/30
                "
                style={{ height: `${height}%` }}
              />

              <span className="mt-2 text-xs text-slate-400">{item.label}</span>

              <span className="text-xs font-semibold text-slate-100">
                {item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Dark skeleton loader */
function ChartSkeleton() {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-sm shadow-slate-950/40 p-6 animate-pulse">
      <div className="h-5 w-1/3 bg-slate-800 rounded mb-6"></div>

      <div className="flex items-end gap-4 h-40">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex flex-col items-center flex-1">
            <div className="w-8 bg-slate-800 rounded-t h-full" />
            <div className="h-3 w-10 bg-slate-800 rounded mt-2" />
            <div className="h-3 w-6 bg-slate-800 rounded mt-1" />
          </div>
        ))}
      </div>
    </div>
  );
}
