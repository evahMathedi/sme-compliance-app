"use client";

import type { Project } from "@/types/project";
import { StatusSelect } from "./StatusSelect";
import { RegulationSelect } from "./RegulationSelect";
import { useProjectFormState } from "@/hooks/useProjectFormState";
import { notifyError, notifySuccess } from "@/utils/toastHelpers";
import { useModal } from "@/providers/ModalProvider";
import { useRegulations } from "@/providers/RegulationProvider";
import SkeletonBlock from "../ui/SkeletonBlock";
import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface ProjectDetailCardProps {
  initialProject: Project;
  saving: boolean;
  onSave: (project: Project) => Promise<void> | void;
  onArchive?: (id: string) => void | Promise<void>;
  editable?: boolean;
}

export default function ProjectDetailCard({
  initialProject,
  saving,
  onSave,
  onArchive,
  editable = true,
}: ProjectDetailCardProps) {
  const { form, setField, setStatus, setRegulation, isDirty } =
    useProjectFormState(initialProject);

  const { openModal } = useModal();
  const { regulations, loading: regulationsLoading } = useRegulations();
  const router = useRouter();

  const isArchived = !!initialProject.archived;
  const isLocked = saving || isArchived;
  const bypassGuard = useRef(false);
  const autoSaveTimer = useRef<NodeJS.Timeout | null>(null);

  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const [activity, setActivity] = useState<
    { message: string; created_at: string }[]
  >([]);

  const selectedRegulation = regulations.find(
    (r) => r.id === form.regulation_id
  );

  /* ===============================
     🔒 BROWSER HARD NAVIGATION BLOCK
     =============================== */

  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      if (!isDirty || isArchived || bypassGuard.current) return;
      e.preventDefault();
      e.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty, isArchived]);

  /* ===============================
     🔒 SOFT ROUTE BLOCK (Next.js)
     =============================== */

  function confirmRouteLeave(next: string) {
    if (bypassGuard.current || !isDirty || isArchived) {
      router.push(next);
      return;
    }

    openModal({
      title: "Unsaved Changes",
      message: "You have unsaved changes. Leave without saving?",
      confirmText: "Leave",
      cancelText: "Stay",
      onConfirm: () => {
        bypassGuard.current = true;
        router.push(next);
      },
    });
  }

  /* ===============================
     🧠 AUTO-SAVE (DEBOUNCED)
     =============================== */

  useEffect(() => {
    if (!isDirty || isArchived || saving) return;

    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);

    autoSaveTimer.current = setTimeout(async () => {
      bypassGuard.current = true;
      await handleSave();
      setLastSavedAt(new Date().toISOString());
      bypassGuard.current = false;
    }, 1200);

    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    };
  }, [form, isDirty, isArchived, saving]);

  /* ===============================
     📝 MINI ACTIVITY LOG
     =============================== */

  useEffect(() => {
    async function loadActivity() {
      try {
        const res = await fetch(`/api/projects/${initialProject.id}/activity`);
        const json = await res.json();
        if (res.ok) setActivity(json.activity || []);
      } catch {}
    }

    loadActivity();
  }, [initialProject.id]);

  /* ===============================
     💾 MANUAL SAVE
     =============================== */

  async function handleSave() {
    if (!isDirty) return;
    bypassGuard.current = true;
    await onSave(form);
    setLastSavedAt(new Date().toISOString());
    bypassGuard.current = false;
  }

  /* ===============================
     🗄 ARCHIVE
     =============================== */

  function openArchiveDialog() {
    if (!initialProject?.id) return;

    openModal({
      title: "Archive Project",
      message: `Archive "${form.name}"? This cannot be undone.`,
      confirmText: "Archive",
      cancelText: "Cancel",
      onConfirm: async () => {
        try {
          await onArchive?.(initialProject.id);
          notifySuccess("Project archived");
        } catch {
          notifyError("Failed to archive");
        }
      },
    });
  }

  /* ===============================
     ⏳ SKELETON STATE
     =============================== */

  if (regulationsLoading) {
    return (
      <main className="max-w-3xl mx-auto p-6 space-y-6 bg-white border rounded">
        <SkeletonBlock className="h-6 w-1/2" />
        <SkeletonBlock className="h-10 w-full" />
        <SkeletonBlock className="h-10 w-full" />
        <SkeletonBlock className="h-10 w-full" />
        <SkeletonBlock className="h-24 w-full" />
      </main>
    );
  }

  /* ===============================
     ✅ NORMAL RENDER
     =============================== */

  return (
    <main className="relative max-w-3xl mx-auto p-6 space-y-6 bg-white rounded border">
      {saving && (
        <div className="absolute inset-0 z-20 bg-white/70 flex items-center justify-center">
          <div className="flex gap-2 text-blue-600">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
            Saving…
          </div>
        </div>
      )}

      <header className="flex justify-between">
        <h1 className="text-xl font-semibold">{form.name}</h1>

        {editable && !isArchived && (
          <button onClick={openArchiveDialog} className="text-sm text-red-600">
            Archive
          </button>
        )}
      </header>

      {/* NAME */}
      <input
        value={form.name}
        disabled={isLocked}
        onChange={(e) => setField("name", e.target.value)}
        className="border rounded px-3 py-2 w-full"
      />

      {/* STATUS */}
      {!isArchived && editable ? (
        <StatusSelect
          value={form.status}
          onChange={setStatus}
          disabled={isLocked}
        />
      ) : (
        <p>{form.status}</p>
      )}

      {/* REGULATION */}
      {!isArchived && editable ? (
        <RegulationSelect
          value={form.regulation_id}
          onChange={setRegulation}
          disabled={isLocked}
        />
      ) : (
        <p>{selectedRegulation?.name ?? "—"}</p>
      )}

      {/* DESCRIPTION */}
      {!isArchived && editable ? (
        <textarea
          value={form.description ?? ""}
          onChange={(e) => setField("description", e.target.value)}
          className="border p-2 w-full"
          rows={4}
        />
      ) : (
        <p>{form.description ?? "—"}</p>
      )}

      {/* LAST SAVED */}
      {lastSavedAt && (
        <div className="text-xs text-slate-500">
          Last saved: {new Date(lastSavedAt).toLocaleTimeString()}
        </div>
      )}

      {/* SAVE */}
      {editable && !isArchived && (
        <button
          onClick={handleSave}
          disabled={!isDirty || saving}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Save
        </button>
      )}

      {/* MINI ACTIVITY LOG */}
      {activity.length > 0 && (
        <div className="pt-4 border-t text-xs space-y-1">
          {activity.slice(0, 5).map((a, i) => (
            <div key={i} className="flex justify-between">
              <span>{a.message}</span>
              <span>{new Date(a.created_at).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      )}

      {!isArchived && (
        <div className="flex justify-end">
          <Link
            href={`/dashboard/projects/${initialProject.id}/obligations`}
            className="text-sm text-blue-600 hover:underline flex items-center gap-1"
          >
            Manage Obligations →
          </Link>
        </div>
      )}
    </main>
  );
}
