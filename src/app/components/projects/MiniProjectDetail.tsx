"use client";

import type { Project } from "@/types/project";
import { useProjectFormState } from "@/hooks/useProjectFormState";
import { StatusSelect } from "./StatusSelect";
import { RegulationSelect } from "./RegulationSelect";
import { toast } from "sonner";
import { useState, useMemo } from "react";
import { useProjectContext } from "@/providers/ProjectProvider";
import { useModal } from "@/providers/ModalProvider";
import { useAuth } from "@/providers/AuthProvider";
import { formatDate } from "@/utils/formatters";
import { useRegulations } from "@/providers/RegulationProvider";
import SkeletonBlock from "../ui/SkeletonBlock";

export default function MiniProjectDetail({ project }: { project: Project }) {
  const { projects, updateLocalProject, archiveProject, unarchiveProject } =
    useProjectContext();

  const { regulations, loading: regulationsLoading } = useRegulations();

  const { closeProjectDrawer } = useModal();
  const { user } = useAuth();
  const authUserId = user?.id;

  const liveProject = useMemo(
    () => projects.find((p) => p.id === project.id) ?? project,
    [projects, project.id]
  );

  const { form, setField, setStatus, setRegulation, isDirty, reset } =
    useProjectFormState(liveProject);

  const [saving, setSaving] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [closing, setClosing] = useState(false); // drawer close animation

  async function onSave() {
    if (!isDirty) return;

    setSaving(true);

    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const body = await res.json();
      if (!res.ok) throw new Error(body.error);

      updateLocalProject(body.project);

      setClosing(true);
      setTimeout(closeProjectDrawer, 250);

      toast.success("Project updated");
    } catch {
      toast.error("Failed to update project");
    } finally {
      setSaving(false);
    }
  }

  /* --------------------------------------------
   * Lifecycle date formatting helper
   * ------------------------------------------ */
  function fmt(date: string | null | undefined) {
    if (!date) return "—";
    return new Date(date).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  async function handleArchive() {
    setProcessing(true);

    try {
      await archiveProject(project.id);

      setClosing(true);
      setTimeout(closeProjectDrawer, 250);

      toast.success("Project archived", {
        action: {
          label: "Undo",
          onClick: async () => {
            await unarchiveProject(project.id);
            toast.success("Project unarchived");
          },
        },
      });
    } catch {
      toast.error("Failed to archive project");
    } finally {
      setProcessing(false);
    }
  }

  const isArchived = !!liveProject.archived;

  return (
    <div
      className={`space-y-6 transition-all duration-200 ${
        closing ? "opacity-0 scale-95" : "opacity-100 scale-100"
      }`}
    >
      {/* HEADER */}
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">{liveProject.name}</h2>
        {/* CREATED BY */}
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 uppercase tracking-wide">
          Created by:{" "}
          {project.created_by === authUserId
            ? "You"
            : project.owner_email || "Unknown"}
        </span>
        {isArchived && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-600">
            Archived
          </span>
        )}
      </div>

      {/* PROJECT LIFECYCLE DATES */}
      <div className="border p-3 rounded bg-slate-50 text-sm">
        <p className="text-slate-700">
          <span className="font-medium">Created:</span>{" "}
          {formatDate(liveProject.created_at)}
        </p>
        <p className="text-slate-700 mt-1">
          <span className="font-medium">Started:</span>{" "}
          {formatDate(liveProject.started_at)}
        </p>
        <p className="text-slate-700 mt-1">
          <span className="font-medium">Completed:</span>{" "}
          {fmt(liveProject.completed_at)}
        </p>
      </div>

      {/* ARCHIVED WARNING */}
      {isArchived && (
        <div className="p-3 rounded border bg-yellow-50 text-sm text-yellow-700">
          This project is archived and cannot be edited. Unarchive it to make
          changes.
        </div>
      )}

      {/* NAME */}
      <div>
        <label className="text-sm font-medium">Name</label>
        <input
          disabled={isArchived}
          value={form.name}
          onChange={(e) => setField("name", e.target.value)}
          className="mt-1 w-full border px-3 py-2 rounded disabled:bg-slate-100"
        />
      </div>

      {/* STATUS */}
      <div>
        <label className="text-sm font-medium">Status</label>
        <StatusSelect
          value={form.status}
          onChange={setStatus}
          disabled={isArchived}
        />
      </div>

      {/* REGULATION */}
      {isArchived ? (
        <p className="mt-1 px-3 py-2 rounded-md bg-slate-50 border text-slate-700">
          {regulations.find((r) => r.id === form.regulation_id)?.name || "—"}
        </p>
      ) : regulationsLoading ? (
        <SkeletonBlock className="h-10 w-full rounded-md mt-1" />
      ) : (
        <RegulationSelect
          value={form.regulation_id}
          onChange={setRegulation}
          regulations={regulations}
        />
      )}

      {/* DESCRIPTION */}
      <div>
        <label className="text-sm font-medium">Description</label>
        <textarea
          disabled={isArchived}
          value={form.description ?? ""}
          onChange={(e) => setField("description", e.target.value || null)}
          className="mt-1 w-full border rounded px-3 py-2 disabled:bg-slate-100"
          rows={4}
        />
      </div>

      {/* FOOTER */}
      <div className="flex justify-between pt-4 border-t">
        <button
          disabled={!isDirty || isArchived}
          className="px-4 py-2 rounded bg-slate-200 disabled:opacity-50"
          onClick={() => reset(project)}
        >
          Reset
        </button>

        <div className="space-x-2">
          {!isArchived ? (
            <button
              disabled={processing}
              className="px-4 py-2 rounded bg-red-600 text-white disabled:opacity-50"
              onClick={handleArchive}
            >
              {processing ? "Archiving…" : "Archive"}
            </button>
          ) : (
            <button
              disabled={processing}
              className="px-4 py-2 rounded bg-green-600 text-white disabled:opacity-50"
              onClick={async () => {
                await unarchiveProject(project.id);
                toast.success("Project restored");
                setClosing(true);
                setTimeout(closeProjectDrawer, 250);
              }}
            >
              {processing ? "…" : "Unarchive"}
            </button>
          )}

          <button
            disabled={!isDirty || saving || isArchived}
            className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50"
            onClick={onSave}
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
