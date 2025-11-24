"use client";

import { useMemo, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Breadcrumb from "@/app/components/ui/Breadcrumb";
import ProjectDetailCard from "@/app/components/projects/ProjectDetailCard";
import { useProjectContext } from "@/providers/ProjectProvider";
import type { Project } from "@/types/project";
import { toast } from "sonner";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const {
    projects,
    getProjects,
    updateLocalProject,
    archiveProject,
    unarchiveProject,
  } = useProjectContext();

  const project = useMemo(
    () => projects.find((p) => p.id === id),
    [projects, id]
  );

  const [saving, setSaving] = useState(false);

  // Load projects if page was opened directly via URL
  useEffect(() => {
    if (!projects.length) void getProjects();
  }, [projects.length, getProjects]);

  // If still not found after load → show fallback
  if (!project) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Projects", href: "/dashboard/projects" },
            { label: "Not Found" },
          ]}
        />
        <p className="text-slate-500 mt-8">Project not found.</p>
      </div>
    );
  }

  // ----------------------------------------------------
  // SAVE HANDLER
  // ----------------------------------------------------
  async function handleSave(next: Project): Promise<void> {
    setSaving(true);
    try {
      const res = await fetch(`/api/projects/${project!.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");

      updateLocalProject(data.project);
      toast.success("Project updated");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to update project";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  // ----------------------------------------------------
  // ARCHIVE HANDLER
  // ----------------------------------------------------
  async function handleArchive(): Promise<void> {
    try {
      await archiveProject(project!.id);
      toast.success("Project archived");
      router.push("/dashboard/projects");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to archive project";
      toast.error(message);
    }
  }

  // (Optional) You can add restore handler if needed
  async function handleUnarchive(): Promise<void> {
    try {
      await unarchiveProject(project!.id);
      toast.success("Project restored");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to unarchive project";
      toast.error(message);
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Projects", href: "/dashboard/projects" },
          { label: project.name },
        ]}
      />

      <ProjectDetailCard
        initialProject={project}
        saving={saving}
        editable
        onSave={handleSave}
        onArchive={handleArchive}
      />
    </div>
  );
}
