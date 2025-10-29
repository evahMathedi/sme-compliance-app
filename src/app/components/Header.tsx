"use client";

import { useAuth } from "@/providers/AuthProvider";

export default function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  if (!isAuthenticated) return null;

  return (
    <header className="flex items-center justify-between px-6 py-3 bg-white border-b">
      <div className="flex flex-col">
        <span className="font-semibold text-slate-800">Welcome</span>
        <span className="text-sm text-slate-500">{user?.email}</span>
      </div>
      <button
        onClick={logout}
        className="px-3 py-1.5 text-sm font-medium bg-red-500 text-white rounded-md hover:bg-red-600 transition"
      >
        Logout
      </button>
    </header>
  );
}
