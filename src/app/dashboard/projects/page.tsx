"use client";

import { useState, useMemo } from "react";
import { useProjectContext } from "@/providers/ProjectProvider";
import ProjectsList from "@/app/dashboard/projects/ProjectsList";
import ProjectFilters from "@/app/components/projects/ProjectFilters";
import NewProjectModal from "@/app/components/modals/NewProjectModal";

export default function ProjectsPage() {
  const { projects, loading } = useProjectContext();

  // ----------------------------------
  // Filter state
  // ----------------------------------
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    regulation: "",
  });

  const [newProjectOpen, setNewProjectOpen] = useState(false);

  function handleFilterChange(next: {
    search?: string;
    status?: string;
    regulation?: string;
  }) {
    setFilters((prev) => ({ ...prev, ...next }));
  }

  // ----------------------------------
  // Derived filtered list
  // ----------------------------------
  const filtered = useMemo(() => {
    return projects
      .filter((p) =>
        filters.search
          ? p.name.toLowerCase().includes(filters.search.toLowerCase())
          : true
      )
      .filter((p) => (filters.status ? p.status === filters.status : true))
      .filter((p) =>
        filters.regulation ? p.regulation_key === filters.regulation : true
      );
  }, [projects, filters]);

  const somethingFilteredOut =
    !loading &&
    projects.length > 0 &&
    filtered.length === 0 &&
    (filters.search || filters.status || filters.regulation);

  return (
    <main className="max-w-6xl mx-auto p-6 space-y-8">
      {/* -----------------------------
          Page Header
      ------------------------------ */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Projects</h1>
          <p className="text-slate-500 text-sm mt-1">
            Manage all your compliance projects in one place.
          </p>
        </div>

        <button
          onClick={() => setNewProjectOpen(true)}
          className="px-4 py-2 rounded-md shadow-sm
                     bg-blue-600 text-white text-sm font-medium
                     hover:bg-blue-700 transition"
        >
          ＋ New Project
        </button>
      </div>

      {/* -----------------------------
          Filters Bar (Sticky)
      ------------------------------ */}
      <div
        className="
          sticky top-0 z-20 bg-slate-50/80 backdrop-blur
          -mx-6 px-6 py-4 border-b
        "
      >
        <ProjectFilters loading={loading} onChange={handleFilterChange} />
      </div>

      {/* -----------------------------
          When filters remove everything
      ------------------------------ */}
      {somethingFilteredOut && (
        <div className="text-center py-10 text-slate-400">
          No projects match your filters.
        </div>
      )}

      {/* -----------------------------
          Project List
      ------------------------------ */}
      <ProjectsList mode="projects" projects={filtered} loading={loading} />

      {/* -----------------------------
          Create Project Modal
      ------------------------------ */}
      <NewProjectModal
        open={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
      />
    </main>
  );
}
