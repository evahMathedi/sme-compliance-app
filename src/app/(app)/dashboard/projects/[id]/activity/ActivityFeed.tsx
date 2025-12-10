"use client";

import UserAvatar from "@/app/components/ui/UserAvatar";
import type { ActivityLog } from "@/types/activity";
import { getActivityDiff } from "./activityHelpers"; // ✅ Import the helper

function formatTime(dateString: string) {
  return new Date(dateString).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function ActivityFeed({ logs }: { logs: ActivityLog[] }) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400 italic border rounded-lg bg-slate-50">
        No activity recorded yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {logs.map((log, index) => {
        const isLast = index === logs.length - 1;

        // ✅ Calculate the diff for "updated" events
        const changes =
          log.event_type === "updated" ? getActivityDiff(log.details) : [];

        // For 'created', we might just show a simple summary (optional)
        const isCreated = log.event_type === "created";

        return (
          <div key={log.id} className="flex gap-4 group">
            <div className="flex flex-col items-center">
              <UserAvatar profile={log.user} size="sm" />
              {!isLast && (
                <div className="w-px h-full bg-slate-200 my-2 group-hover:bg-slate-300 transition-colors" />
              )}
            </div>

            <div className="flex-1 pb-6">
              <div className="flex items-baseline justify-between">
                <p className="text-sm font-medium text-slate-800">
                  <span className="capitalize">
                    {log.user?.full_name || log.user?.email || "System"}
                  </span>
                </p>
                <span className="text-xs text-slate-400 whitespace-nowrap ml-4">
                  {formatTime(log.created_at)}
                </span>
              </div>

              <p className="text-sm text-slate-600 mt-0.5">{log.message}</p>

              {/* ✅ Render Clean Diff instead of JSON */}
              {changes.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {changes.map((change: string, i: number) => (
                    <li
                      key={i}
                      className="text-xs text-slate-500 bg-slate-50 border px-2 py-1 rounded w-fit"
                    >
                      {change}
                    </li>
                  ))}
                </ul>
              )}

              {/* Fallback for creation or other events with data but no diff logic */}
              {isCreated && log.details && (
                <div className="mt-2 text-xs text-slate-400 italic">
                  Project initialized
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
