"use client";

import { useEffect, useMemo, useState } from "react";
import type { Project, ProjectStatus } from "@/types/project";

export function useProjectFormState(initial: Project) {
  console.log("🟡 useProjectFormState called with initial:", initial);

  // Baseline snapshot for resets and dirty-check
  const resetBaseline = useMemo(() => {
    console.log("🟠 resetBaseline recalculating");

    return {
      ...initial,
      regulation_id: initial.regulation_id ?? null, // ✅ UUID-safe
    };
  }, [initial]);

  // Initialize form from baseline
  const [form, setForm] = useState<Project>(resetBaseline);

  // Reset form when switching between projects
  useEffect(() => {
    console.log("🔴 useEffect triggered - resetting form to:", resetBaseline);
    setForm(resetBaseline);
  }, [resetBaseline]);

  // Detect unsaved changes against baseline
  const isDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(resetBaseline),
    [form, resetBaseline]
  );

  // Generic field setter
  function setField<K extends keyof Project>(key: K, value: Project[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  // ✅ Status setter (unchanged)
  const setStatus = (v: ProjectStatus) => setField("status", v);

  // ✅ Regulation setter (UUID-based)
  const setRegulation = (v: string | null) =>
    setField("regulation_id", v as Project["regulation_id"]);

  // ✅ Reset (UUID-safe)
  function reset(next?: Project) {
    setForm(
      next
        ? {
            ...next,
            regulation_id: next.regulation_id ?? null,
          }
        : resetBaseline
    );
  }

  return {
    form,
    setField,
    setStatus,
    setRegulation, // ✅ now (v: string | null) => void
    isDirty,
    reset,
  };
}
