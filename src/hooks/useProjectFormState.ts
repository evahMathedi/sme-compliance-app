"use client";
import { useEffect, useMemo, useState } from "react";
import type { Project, ProjectStatus, RegulationKey } from "@/types/project";

export function useProjectFormState(initial: Project) {
  console.log("🟡 useProjectFormState called with initial:", initial);

  // Baseline snapshot for resets and dirty-check; changes only when project id changes
  const resetBaseline = useMemo(() => {
    console.log("🟠 resetBaseline recalculating");
    return { ...initial, regulation_key: initial.regulation_key ?? null };
  }, [initial /*.id, initial.updated_at]*/]);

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

  // Set any field on project safely
  function setField<K extends keyof Project>(key: K, value: Project[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  const setStatus = (v: ProjectStatus) => setField("status", v);
  const setRegulation = (v: RegulationKey | null) =>
    setField("regulation_key", v);

  function reset(next?: Project) {
    setForm(
      next
        ? { ...next, regulation_key: next.regulation_key ?? null }
        : resetBaseline
    );
  }

  return { form, setField, setStatus, setRegulation, isDirty, reset };
}
