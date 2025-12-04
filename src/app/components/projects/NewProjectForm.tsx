"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useProjectContext } from "@/providers/ProjectProvider";
import type { Project, ProjectStatus } from "@/types/project";
import type { Regulation } from "@/types/regulation";

interface NewProjectFormProps {
  statuses: ProjectStatus[];
  regulations: Regulation[];
  onCreated?: (project: Project) => void;
}

type FormState = {
  name: string;
  status: ProjectStatus | "";
  regulation_id: string;
  description: string;
};

export default function NewProjectForm({
  statuses,
  regulations,
  onCreated,
}: NewProjectFormProps) {
  const [form, setForm] = useState<FormState>({
    name: "",
    status: "",
    regulation_id: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const { createProject } = useProjectContext();

  const canSubmit = form.name.trim() !== "" && form.regulation_id !== "";

  async function handleCreate() {
    if (!form.name.trim()) {
      toast.error("Project name is required");
      return;
    }

    if (!form.regulation_id) {
      toast.error("Please select a regulation");
      return;
    }

    setLoading(true);
    try {
      const selectedStatus: ProjectStatus | undefined =
        statuses.find((s) => s === form.status) ?? statuses[0];

      if (!selectedStatus) {
        toast.error("Please select a status");
        return;
      }

      const project = await createProject(
        form.name.trim(),
        form.regulation_id, // FK UUID
        selectedStatus,
        form.description || null
      );

      toast.success("Project created successfully");

      setForm({
        name: "",
        status: "",
        regulation_id: "",
        description: "",
      });

      onCreated?.(project);
    } catch (err) {
      console.error(err);
      toast.error("Failed to create project");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="bg-white border rounded-lg shadow-sm p-6 space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">
        Create New Project
      </h2>

      {/* Name */}
      <input
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        className="border rounded-md px-3 py-2 w-full"
        placeholder="Project name"
      />

      {/* Status */}
      <select
        value={form.status}
        onChange={(e) => {
          const value = e.target.value as ProjectStatus | "";
          const nextStatus = statuses.includes(value as ProjectStatus)
            ? (value as ProjectStatus)
            : "";
          setForm({ ...form, status: nextStatus });
        }}
        className="border rounded-md px-3 py-2 w-full"
      >
        <option value="">Select status</option>
        {statuses.map((s) => (
          <option key={s} value={s}>
            {s.replace(/_/g, " ")}
          </option>
        ))}
      </select>

      {/* Regulation (UUID-based) */}
      <select
        value={form.regulation_id}
        onChange={(e) => setForm({ ...form, regulation_id: e.target.value })}
        className="border rounded-md px-3 py-2 w-full"
      >
        <option value="">Select regulation</option>
        {regulations.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name}
          </option>
        ))}
      </select>

      {/* Description */}
      <textarea
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
        className="border rounded-md px-3 py-2 w-full"
        placeholder="Optional description"
      />

      <button
        type="button"
        onClick={handleCreate}
        disabled={!canSubmit || loading}
        className="px-4 py-2 bg-blue-600 text-white rounded-md"
      >
        {loading ? "Creating." : "Create Project"}
      </button>
    </form>
  );
}
