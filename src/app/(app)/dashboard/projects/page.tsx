"use client";

import { useState, useMemo } from "react";
import { useProjectContext } from "@/providers/ProjectProvider";
import ProjectsList from "@/app/(app)/dashboard/projects/ProjectsList";
import ProjectFilters from "@/app/components/projects/ProjectFilters";
import NewProjectModal from "@/app/components/modals/NewProjectModal";

export default function ProjectsPage() {
  const { projects, loading } = useProjectContext();

  const [filters, setFilters] = useState({
    search: "",
    status: "",
    regulation_id: "",
  });

  const [newProjectOpen, setNewProjectOpen] = useState(false);

  function handleFilterChange(next: {
    search?: string;
    status?: string;
    regulation_id?: string;
  }) {
    setFilters((prev) => ({ ...prev, ...next }));
  }

  const filtered = useMemo(() => {
    return projects
      .filter((p) =>
        filters.search
          ? p.name.toLowerCase().includes(filters.search.toLowerCase())
          : true
      )
      .filter((p) => (filters.status ? p.status === filters.status : true))
      .filter((p) =>
        filters.regulation_id ? p.regulation_id === filters.regulation_id : true
      );
  }, [projects, filters]);

  const somethingFilteredOut =
    !loading &&
    projects.length > 0 &&
    filtered.length === 0 &&
    (filters.search || filters.status || filters.regulation_id);

  return (
    <main className="max-w-6xl mx-auto p-6 space-y-8">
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

      <div
        className="sticky top-0 z-20 bg-slate-50/80 backdrop-blur
                      -mx-6 px-6 py-4 border-b"
      >
        <ProjectFilters loading={loading} onChange={handleFilterChange} />
      </div>

      {somethingFilteredOut && (
        <div className="text-center py-10 text-slate-400">
          No projects match your filters.
        </div>
      )}

      <ProjectsList mode="projects" projects={filtered} loading={loading} />

      <NewProjectModal
        open={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
      />
    </main>
  );
}
