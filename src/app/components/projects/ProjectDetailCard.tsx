"use client";

import type { Project } from "@/types/project";
import { StatusSelect } from "./StatusSelect";
import { RegulationSelect } from "./RegulationSelect";
import { useProjectFormState } from "@/hooks/useProjectFormState";
import { notifyError, notifySuccess } from "@/utils/toastHelpers";
import { useModal } from "@/providers/ModalProvider";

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

  async function handleSave() {
    if (!isDirty) return;
    await onSave(form);
  }

  function openArchiveDialog() {
    if (!initialProject?.id) return;

    openModal({
      title: "Archive Project",
      message: `Are you sure you want to archive "${form.name}"?\nThis action cannot be undone.`,
      confirmText: "Archive",
      cancelText: "Cancel",
      onConfirm: async () => {
        try {
          if (!initialProject?.id) {
            notifyError("Project is missing an ID, cannot archive.");
            return;
          }
          await onArchive?.(initialProject.id);
          notifySuccess("Project archived");
        } catch (err) {
          notifyError(
            err instanceof Error ? err.message : "Failed to archive project"
          );
        }
      },
    });
  }

  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6 bg-white rounded-lg shadow-sm border">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-800">{form.name}</h1>

        {editable && (
          <button
            onClick={openArchiveDialog}
            className="text-sm text-red-600 hover:text-red-700"
          >
            Archive
          </button>
        )}
      </header>

      <div className="space-y-4">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium mb-1">Name</label>
          {editable ? (
            <input
              type="text"
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
              className="border rounded-md px-3 py-2 w-full"
            />
          ) : (
            <p className="px-3 py-2 rounded-md bg-slate-50 border text-slate-700">
              {form.name || "—"}
            </p>
          )}
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium mb-1">Status</label>
          {editable ? (
            <StatusSelect value={form.status} onChange={setStatus} />
          ) : (
            <p className="px-3 py-2 rounded-md bg-slate-50 border text-slate-700">
              {form.status.replace(/_/g, " ")}
            </p>
          )}
        </div>

        {/* Regulation */}
        <div>
          <label className="block text-sm font-medium mb-1">Regulation</label>
          {editable ? (
            <RegulationSelect
              value={form.regulation_key ?? null}
              onChange={setRegulation}
            />
          ) : (
            <p className="px-3 py-2 rounded-md bg-slate-50 border text-slate-700">
              {form.regulation_key?.replace(/_/g, " ") || "—"}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          {editable ? (
            <textarea
              value={form.description ?? ""}
              onChange={(e) => setField("description", e.target.value || null)}
              className="border rounded-md px-3 py-2 w-full"
              rows={4}
            />
          ) : (
            <p className="px-3 py-2 rounded-md bg-slate-50 border text-slate-700 whitespace-pre-wrap">
              {form.description ?? "—"}
            </p>
          )}
        </div>
      </div>

      {editable && (
        <div className="pt-4 border-t flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving || !isDirty}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            aria-busy={saving}
          >
            {saving ? "Saving..." : isDirty ? "Save changes" : "No changes"}
          </button>
        </div>
      )}
    </main>
  );
}
