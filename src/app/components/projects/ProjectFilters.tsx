"use client";

import { useEffect, useState, useRef } from "react";
import { useAuthFetch } from "@/lib/api/useAuthFetch";
import type { ProjectFiltersProps } from "@/types/project";

export default function ProjectFilters({
  loading,
  onChange,
}: ProjectFiltersProps) {
  const [statuses, setStatuses] = useState<string[]>([]);
  const [regulations, setRegulations] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    status: "",
    regulation: "",
    search: "",
  });
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const authFetch = useAuthFetch();

  // ---------------------------------------------------------
  // Fetch enums
  // ---------------------------------------------------------
  useEffect(() => {
    async function fetchEnums() {
      try {
        const res = await authFetch("/api/enums");
        const data = await res.json();

        if (res.ok) {
          setStatuses(data.project_statuses || []);
          setRegulations(data.regulation_keys || []);
        }
      } catch (err) {
        console.error("Failed to load enums:", err);
      }
    }

    fetchEnums();
  }, [authFetch]);

  // ---------------------------------------------------------
  // Handle filter updates
  // ---------------------------------------------------------
  function handleChange(
    key: "status" | "regulation" | "search",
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
  // ---------------------------------------------------------
  // Reset filters
  // ---------------------------------------------------------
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

      {/* Regulation */}
      <div>
        <label className="block text-sm font-medium mb-1">Regulation</label>
        <select
          value={filters.regulation}
          onChange={(e) => handleChange("regulation", e.target.value)}
          className="border rounded-md px-3 py-2"
        >
          <option value="">All</option>
          {regulations.map((r) => (
            <option key={r} value={r}>
              {r.replace(/_/g, " ")}
            </option>
          ))}
        </select>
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
            <div className="animate-spin h-4 w-4 border-2 border-slate-400 border-t-transparent rounded-full"></div>
          </div>
        )}
      </div>
    </div>
  );
}
