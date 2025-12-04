"use client";

import { useState } from "react";
import { notifyError, notifySuccess } from "@/utils/toastHelpers";
import { RegulationSelect } from "../projects/RegulationSelect";
import { StatusSelect } from "../projects/StatusSelect";
import { Database } from "@/types/database.types";
import { useProjectContext } from "@/providers/ProjectProvider";
import { useRegulations } from "@/providers/RegulationProvider";

interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
}

export default function NewProjectModal({
  open,
  onClose,
}: NewProjectModalProps) {
  const { createProject } = useProjectContext();
  const { regulations, loading: regulationsLoading } = useRegulations();

  const [name, setName] = useState("");
  const [regulationId, setRegulationId] = useState<string | null>(null); // ✅ selected id
  const [status, setStatus] =
    useState<Database["public"]["Enums"]["project_status_enum"]>("not_started");

  const [saving, setSaving] = useState(false);

  if (!open) return null;

  async function handleCreate() {
    if (!name.trim()) {
      notifyError("Project name is required.");
      return;
    }

    if (!regulationId) {
      notifyError("Please select a regulation.");
      return;
    }

    try {
      setSaving(true);

      await createProject(
        name.trim(),
        regulationId, // ✅ FK UUID
        status
      );

      notifySuccess("Project created!");
      onClose();

      // ✅ Reset form cleanly
      setName("");
      setRegulationId(null);
      setStatus("not_started");
    } catch (err) {
      notifyError(
        err instanceof Error ? err.message : "Failed to create project."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg space-y-4">
        <h2 className="text-lg font-semibold">Create New Project</h2>

        {/* Project Name */}
        <div>
          <label className="block text-sm font-medium mb-1">Project Name</label>
          <input
            className="border rounded px-3 py-2 w-full"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter project name"
          />
        </div>

        {/* Regulation */}
        <div>
          <label className="block text-sm font-medium mb-1">Regulation</label>
          <RegulationSelect
            value={regulationId}
            regulations={regulations}
            onChange={setRegulationId}
            disabled={regulationsLoading}
          />
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium mb-1">Status</label>
          <StatusSelect value={status} onChange={setStatus} />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded border border-gray-300 hover:bg-gray-100"
            disabled={saving}
          >
            Cancel
          </button>

          <button
            onClick={handleCreate}
            disabled={saving}
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Creating..." : "Create Project"}
          </button>
        </div>
      </div>
    </div>
  );
}
