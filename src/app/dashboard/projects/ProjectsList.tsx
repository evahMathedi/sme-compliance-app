"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/types/project";
import ProjectCard from "@/app/components/projects/ProjectCard";
import { useProjectContext } from "@/providers/ProjectProvider";
import { useModal } from "@/providers/ModalProvider";
import { notifyError, notifySuccess } from "@/utils/toastHelpers";
import ErrorBanner from "@/app/components/ui/ErrorBanner";
import { mapApiError } from "@/lib/api/apiErrorMapper";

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
    getProjects,
  } = useProjectContext();

  const { openProjectDrawer, openModal } = useModal();
  const [error, setError] = useState<string | null>(null);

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
          const mapped = mapApiError(err);
          setError(mapped.message);
          notifyError(mapped.message);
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
          const mapped = mapApiError(err);
          setError(mapped.message);
          notifyError(mapped.message);
        }
      },
    });
  }

  /* ---------------------------------------------
   * Loading
   * --------------------------------------------- */
  if (effectiveLoading) {
    return (
      <p className="text-center text-slate-500 py-10">Loading projects…</p>
    );
  }

  /* ---------------------------------------------
   * Error State (NEW)
   * ---------------------------------------------*/
  if (error) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <ErrorBanner
          tone="error"
          title="Projects Load Failed"
          message={error}
          onRetry={() => {
            setError(null);
            getProjects();
          }}
        />
      </div>
    );
  }

  /* ---------------------------------------------
   * Empty State (UPDATED)
   * ------------------------------------------- */
  if (!allProjects.length) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <ErrorBanner
          tone="info"
          title="No Projects Yet"
          message="Create your first compliance project to get started."
        />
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
