"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { useAuth } from "@/providers/AuthProvider";
import {
  FolderKanban,
  FileText,
  ClipboardList,
  FileCheck,
  Archive,
  Settings,
} from "lucide-react";

export default function Sidebar({
  collapsed = false,
}: {
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const { user } = useAuth();

  const navItems = [
    { name: "Projects", href: "/app/projects", icon: FolderKanban },
    { name: "Obligations", href: "/app/obligations", icon: FileText },
    { name: "Tasks", href: "/app/tasks", icon: ClipboardList },
    { name: "Documents", href: "/app/documents", icon: FileCheck },
    { name: "Evidence", href: "/app/evidence", icon: Archive },
    { name: "Settings", href: "/app/settings", icon: Settings, role: "admin" },
  ];

  return (
    <aside className="w-64 bg-slate-800 text-slate-200 flex flex-col">
      <div className="px-6 py-4 font-semibold text-slate-100 text-lg">
        {collapsed ? "CO" : "Compliance OS"}
      </div>
      <nav className="flex-1 mt-4 space-y-1">
        {navItems.map(({ name, href, role, icon: Icon }) => {
          if (role && user?.role !== role) return null;
          const isActive = pathname.startsWith(href);

          return (
            <Link
              key={name}
              href={href}
              className={clsx(
                "flex items-center px-6 py-2 text-sm font-medium transition-colors rounded-r-md",
                isActive
                  ? "bg-slate-700 border-l-4 border-blue-500 text-white"
                  : "hover:bg-slate-600 text-slate-200"
              )}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span className="ml-3">{name}</span>}

              {collapsed && (
                <span
                  role="tooltip"
                  className="absolute left-full ml-3 top-1/2 -translate-y-1/2
                     bg-slate-900 text-white text-xs rounded px-2 py-1 opacity-0 
                     scale-95 group-hover:opacity-100 group-hover:scale-100 
                     pointer-events-none transition-all whitespace-nowrap origin-left shadow-lg"
                >
                  {name}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
