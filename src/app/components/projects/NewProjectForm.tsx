"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useProjectContext } from "@/providers/ProjectProvider";
import type { Project, ProjectStatus } from "@/types/project";
import { RegulationKey } from "@/types/project";
import ErrorBanner from "../ui/ErrorBanner";

interface NewProjectFormProps {
  statuses: string[];
  regulations: string[];
  onCreated?: (project: Project) => void; // optional callback
}

export default function NewProjectForm({
  statuses,
  regulations,
  onCreated,
}: NewProjectFormProps) {
  const [form, setForm] = useState({
    name: "",
    status: "",
    regulation_key: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const { createProject } = useProjectContext();
  const canSubmit = form.name.trim() !== "" && form.regulation_key !== "";

  async function handleCreate() {
    if (!form.name.trim()) {
      toast.error("Project name is required");
      return;
    }

    if (!form.regulation_key) {
      toast.error("Please select a regulation");
      return;
    }

    setLoading(true);
    try {
      const project = await createProject(
        form.name,
        form.regulation_key as RegulationKey,
        form.status as ProjectStatus,
        form.description || null
      );
      if (!project) throw new Error("Failed to create project");
      if (!project) {
        return (
          <div className="p-4">
            <ErrorBanner
              tone="error"
              title="Project Creation"
              message="Failed to create project."
              onRetry={() => window.location.reload()}
            />
          </div>
        );
      }

      toast.success("Project created successfully");
      setForm({ name: "", status: "", regulation_key: "", description: "" });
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

      {/* Project name */}
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Project Name
        </label>
        <input
          suppressHydrationWarning
          id="name"
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="border border-slate-300 rounded-md px-3 py-2 w-full text-sm"
          placeholder="Enter project name"
        />
      </div>

      {/* Status */}
      <div>
        <label
          htmlFor="status"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Status
        </label>
        <select
          suppressHydrationWarning
          id="status"
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="border border-slate-300 rounded-md px-3 py-2 w-full text-sm"
        >
          <option value="">Select status</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </div>

      {/* Regulation */}
      <div>
        <label
          htmlFor="regulation"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Regulation
        </label>
        <select
          suppressHydrationWarning
          id="regulation"
          value={form.regulation_key}
          onChange={(e) => setForm({ ...form, regulation_key: e.target.value })}
          className="border border-slate-300 rounded-md px-3 py-2 w-full text-sm"
        >
          <option value="">Select regulation</option>
          {regulations.map((r) => (
            <option key={r} value={r}>
              {r.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Description
        </label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="border border-slate-300 rounded-md px-3 py-2 w-full text-sm"
          placeholder="Optional description..."
        />
      </div>

      {/* Submit button */}
      <div className="pt-3 border-t flex justify-end">
        <button
          suppressHydrationWarning
          type="button"
          onClick={handleCreate}
          disabled={loading || !canSubmit}
          className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Project"}
        </button>
      </div>
    </form>
  );
}
