"use client";

import { useProjectContext } from "@/providers/ProjectProvider";
import { ClockIcon } from "@heroicons/react/24/outline";

export default function RecentlyUpdatedProjects() {
  const { projects, loading } = useProjectContext();

  const recent = [...projects]
    .filter((p) => !!p.updated_at)
    .sort((a, b) => {
      const da = new Date(a.updated_at ?? 0).getTime();
      const db = new Date(b.updated_at ?? 0).getTime();
      return db - da;
    })
    .slice(0, 5);

  if (loading) {
    return (
      <div className="p-6 bg-white border rounded-xl shadow-sm animate-pulse">
        <div className="h-6 w-40 bg-slate-200 rounded mb-4"></div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-4 bg-slate-200 rounded w-3/4"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white border rounded-xl shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <ClockIcon className="w-5 h-5 text-slate-600" />
        <h2 className="text-lg font-semibold text-slate-800">
          Recently Updated
        </h2>
      </div>

      {recent.length === 0 ? (
        <p className="text-sm text-slate-500">No recent updates.</p>
      ) : (
        <ul className="space-y-3">
          {recent.map((p) => (
            <li
              key={p.id}
              className="flex justify-between items-center border-b last:border-none pb-2"
            >
              <span className="text-slate-800 font-medium">{p.name}</span>
              <span className="text-sm text-slate-500">
                {p.updated_at
                  ? new Date(p.updated_at).toLocaleDateString()
                  : "—"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
