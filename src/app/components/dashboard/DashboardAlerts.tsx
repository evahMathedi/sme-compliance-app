// src/app/components/dashboard/DashboardAlerts.tsx
import { Bell } from "lucide-react";

/**
 * Simple placeholder alerts panel until real alert rules exist.
 */
export default function DashboardAlerts() {
  // TODO: Wire this to a real alerts source once you have tasks/risks/audits
  const alerts: Array<{
    id: string;
    message: string;
    type?: "info" | "warning" | "danger";
  }> = [];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
        <Bell className="h-5 w-5 text-slate-400" />
        Alerts & Notifications
      </h2>

      {alerts.length === 0 ? (
        <p className="text-sm text-slate-400">
          No current alerts. You’re all caught up!
        </p>
      ) : (
        <ul className="space-y-3">
          {alerts.map((a) => (
            <li
              key={a.id}
              className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm"
            >
              {a.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
