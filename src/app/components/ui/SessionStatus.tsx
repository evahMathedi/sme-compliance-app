"use client";
import { useAuthRefresh } from "@/hooks/useAuthRefresh";

export function SessionStatus() {
  const { remaining } = useAuthRefresh();

  // 🔒 Only show in development mode
  if (process.env.NODE_ENV !== "development") return null;

  if (!remaining) return null;

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return (
    <span className="text-xs text-slate-500">
      Session expires in {minutes}:{seconds.toString().padStart(2, "0")}
    </span>
  );
}
