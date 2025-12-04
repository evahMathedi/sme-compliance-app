"use client";

import { useEffect, useState, useRef } from "react";
import { useAuthFetch } from "@/lib/api/useAuthFetch";
import type { ProjectFiltersProps } from "@/types/project";
import { useRegulations } from "@/providers/RegulationProvider";

export default function ProjectFilters({
  loading,
  onChange,
}: ProjectFiltersProps) {
  const { regulations, loading: regulationsLoading } = useRegulations();
  const [statuses, setStatuses] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    status: "",
    regulation_id: "",
    search: "",
  });

  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const authFetch = useAuthFetch();

  /* -------------------------------
   * Fetch enums + regulations
   * ------------------------------- */
  useEffect(() => {
    async function fetchEnums() {
      try {
        const res = await authFetch("/api/enums");
        const data = await res.json();
        if (res.ok) setStatuses(data.project_statuses || []);
      } catch (err) {
        console.error("Failed to load enums:", err);
      }
    }

    fetchEnums();
  }, [authFetch]);

  /* -------------------------------
   * Handle changes
   * ------------------------------- */
  function handleChange(
    key: "status" | "regulation_id" | "search",
    value: string
  ) {
    const next = { ...filters, [key]: value };
    setFilters(next);

    if (key === "search") {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => onChange(next), 300);
    } else {
      onChange(next);
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-4 mb-6">
      {/* Status */}
      <div>
        <label className="block text-sm font-medium mb-1">Status</label>
        <select
          value={filters.status}
          onChange={(e) => handleChange("status", e.target.value)}
          className="border rounded-md px-3 py-2"
        >
          <option value="">All</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </div>

      {/* ---------------- Regulation (WITH SKELETON) ---------------- */}
      <div>
        <label className="block text-sm font-medium mb-1">Regulation</label>

        {regulationsLoading ? (
          /* ✅ SKELETON */
          <div className="h-[38px] w-[220px] rounded-md bg-slate-200 animate-pulse" />
        ) : (
          <select
            value={filters.regulation_id}
            onChange={(e) => handleChange("regulation_id", e.target.value)}
            className="border rounded-md px-3 py-2"
          >
            <option value="">All</option>
            {regulations.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Search */}
      <div className="relative flex-1">
        <input
          type="text"
          placeholder="Search projects..."
          value={filters.search}
          onChange={(e) => handleChange("search", e.target.value)}
          className="w-full border rounded p-2 pr-10"
        />

        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="animate-spin h-4 w-4 border-2 border-slate-400 border-t-transparent rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
}
