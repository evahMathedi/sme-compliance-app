"use client";

import { useProjectActivity } from "@/hooks/useProjectActivity";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import type { Project } from "@/types/project";
import ErrorBanner from "@/app/components/ui/ErrorBanner";

interface Props {
  project: Project;
}

export default function ProjectDrawerActivityTab({ project }: Props) {
  const { activity, loading, error } = useProjectActivity(project.id);

  // ---------------------------
  // Loading
  // ---------------------------
  if (loading) {
    return (
      <div className="py-10 flex justify-center">
        <LoadingSpinner label="Loading activity..." />
      </div>
    );
  }

  // ---------------------------
  // Error
  // ---------------------------
  if (error) {
    return (
      <div className="p-4">
        <ErrorBanner
          tone="error"
          title="Activity Load Failed"
          message="We could not load the project activity log."
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  // ---------------------------
  // Empty
  // ---------------------------
  if (!activity.length) {
    return (
      <div className="text-sm text-slate-500 p-4">
        No activity yet. Updates to this project will appear here.
      </div>
    );
  }

  // ---------------------------
  // Group activity by date
  // ---------------------------
  const grouped = activity.reduce(
    (acc, evt) => {
      const day = new Date(evt.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "2-digit",
      });

      if (!acc[day]) acc[day] = [];
      acc[day].push(evt);

      return acc;
    },
    {} as Record<string, typeof activity>
  );

  // ---------------------------
  // Render
  // ---------------------------
  return (
    <div className="space-y-6 p-2">
      {Object.entries(grouped).map(([day, list]) => (
        <div key={day} className="space-y-2">
          <p className="text-xs font-semibold text-slate-400 uppercase">
            {day}
          </p>

          <ul className="space-y-3">
            {list.map((evt) => (
              <li key={evt.id} className="flex items-start gap-3">
                <span className="text-slate-400 text-xs w-20">
                  {new Date(evt.created_at).toLocaleTimeString(undefined, {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>

                <div>
                  <p className="text-sm text-slate-100">{evt.message}</p>

                  <p className="text-xs text-slate-500 mt-1">
                    {evt.event_type}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
