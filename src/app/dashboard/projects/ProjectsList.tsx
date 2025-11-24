"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/types/project";
import ProjectCard from "@/app/components/projects/ProjectCard";
import { useProjectContext } from "@/providers/ProjectProvider";
import { useModal } from "@/providers/ModalProvider";
import { notifyError, notifySuccess } from "@/utils/toastHelpers";

type ProjectsListMode = "dashboard" | "projects";

interface ProjectsListProps {
  mode?: ProjectsListMode;
  projects?: Project[];
  loading?: boolean;
}

export default function ProjectsList({
  mode = "dashboard",
  projects,
  loading,
}: ProjectsListProps) {
  const {
    projects: contextProjects,
    loading: contextLoading,
    archiveProject,
    unarchiveProject,
  } = useProjectContext();

  const { openProjectDrawer, openModal } = useModal();

  const effectiveLoading = loading ?? contextLoading;
  const allProjects = projects ?? contextProjects;

  // Split
  const active = useMemo(
    () => allProjects.filter((p) => !p.archived),
    [allProjects]
  );
  const archived = useMemo(
    () => allProjects.filter((p) => p.archived),
    [allProjects]
  );

  const [showArchived, setShowArchived] = useState(mode === "projects");

  /* ---------------------------------------------
   * Archive handler
   * ------------------------------------------- */
  function handleArchive(id: string, name: string) {
    openModal({
      title: "Archive Project",
      message: `Are you sure you want to archive "${name}"?`,
      tone: "danger",
      confirmText: "Archive",
      cancelText: "Cancel",
      onConfirm: async () => {
        try {
          await archiveProject(id);
          notifySuccess("Project archived");
        } catch (err) {
          notifyError(
            err instanceof Error ? err.message : "Failed to archive project"
          );
        }
      },
    });
  }

  /* ---------------------------------------------
   * Unarchive handler
   * ------------------------------------------- */
  function handleUnarchive(id: string, name: string) {
    openModal({
      title: "Unarchive Project",
      message: `Do you want to unarchive "${name}" and return it to active projects?`,
      tone: "info",
      confirmText: "Unarchive",
      cancelText: "Cancel",
      onConfirm: async () => {
        try {
          await unarchiveProject(id);
          notifySuccess("Project unarchived");
        } catch (err) {
          notifyError(
            err instanceof Error ? err.message : "Failed to unarchive project"
          );
        }
      },
    });
  }

  /* ---------------------------------------------
   * Loading / empty
   * ------------------------------------------- */
  if (effectiveLoading) {
    return (
      <p className="text-center text-slate-500 py-10">Loading projects…</p>
    );
  }

  if (!allProjects.length) {
    return (
      <div className="border rounded-lg bg-white p-8 text-center text-slate-500">
        <p className="font-medium mb-1">No projects yet</p>
        <p className="text-sm">
          Create your first compliance project to get started.
        </p>
      </div>
    );
  }

  /* ---------------------------------------------
   * Render list
   * ------------------------------------------- */
  return (
    <div className="space-y-8">
      {/* Active projects */}
      <section>
        {mode === "projects" && (
          <h2 className="text-sm font-semibold text-slate-600 mb-3 uppercase tracking-wide">
            Active Projects
          </h2>
        )}

        {active.length === 0 ? (
          <p className="text-sm text-slate-500">
            No active projects. You may have archived everything.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {active.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={() => openProjectDrawer(project)}
                onArchive={() => handleArchive(project.id, project.name)}
                onUnarchive={() => handleUnarchive(project.id, project.name)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Archived projects */}
      {archived.length > 0 && (
        <section className="border-t pt-4">
          <button
            type="button"
            onClick={() => setShowArchived((prev) => !prev)}
            className="flex items-center justify-between w-full text-left"
          >
            <span className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
              Archived Projects ({archived.length})
            </span>
            <span className="text-xs text-slate-500">
              {showArchived ? "Hide" : "Show"}
            </span>
          </button>

          {showArchived && (
            <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {archived.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onEdit={() => openProjectDrawer(project)}
                  onArchive={() => handleArchive(project.id, project.name)}
                  onUnarchive={() => handleUnarchive(project.id, project.name)}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
