"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  ClipboardList,
  FileCheck,
  Archive,
  Settings,
  Shield,
  KeyRound,
} from "lucide-react";
import { useProjectContext } from "@/providers/ProjectProvider";

export default function Sidebar({
  collapsed = false,
}: {
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { activeCount, loading } = useProjectContext();

  // --------------------------
  // Core Navigation
  // --------------------------
  const mainNav = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Projects", href: "/dashboard/projects", icon: FolderKanban },
    { name: "Obligations", href: "/dashboard/obligations", icon: FileText },
    { name: "Tasks", href: "/dashboard/tasks", icon: ClipboardList },
    { name: "Documents", href: "/dashboard/documents", icon: FileCheck },
    { name: "Evidence", href: "/dashboard/evidence", icon: Archive },
  ];

  // --------------------------
  // Admin Navigation
  // --------------------------
  const adminNav = [
    {
      name: "Admin Dashboard",
      href: "/dashboard/admin?tab=security",
      icon: Shield,
    },
    {
      name: "Permissions",
      href: "/dashboard/admin?tab=permissions",
      icon: KeyRound,
    },
    { name: "Settings", href: "/dashboard/admin?tab=settings", icon: Settings },
  ];

  // --------------------------
  // Filter based on user role
  // --------------------------
  const canSeeAdmin = user?.role === "admin";

  return (
    <aside
      className={`h-full bg-slate-800 text-slate-200 flex flex-col ${
        collapsed ? "w-20" : "w-64"
      } transition-all duration-200`}
    >
      <nav className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* --- Main Section --- */}
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Main
          </h2>
          {mainNav.map((item) => {
            const active = pathname === item.href;
            return (
              <a
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 p-2 rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-slate-700 text-white"
                    : "hover:bg-slate-700/40 text-slate-300"
                }`}
              >
                <item.icon className="h-5 w-5" />
                {!collapsed && <span>{item.name}</span>}
                {item.name === "Projects" && !collapsed && (
                  <span className="ml-auto text-xs text-slate-400">
                    {loading ? "…" : activeCount}
                  </span>
                )}
              </a>
            );
          })}
        </div>

        {/* --- Admin Section (only for admins) --- */}
        {canSeeAdmin && (
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Admin
            </h2>
            {adminNav.map((item) => {
              const active = pathname === item.href;
              return (
                <a
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 p-2 rounded-lg text-sm transition-colors ${
                    active
                      ? "bg-red-600 text-white"
                      : "hover:bg-red-800/40 text-slate-300"
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  {!collapsed && <span>{item.name}</span>}
                </a>
              );
            })}
          </div>
        )}
      </nav>
    </aside>
  );
}
