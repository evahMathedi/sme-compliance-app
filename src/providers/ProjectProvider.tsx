"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { useAuth } from "./AuthProvider";
import { useAuthFetch } from "@/lib/api/useAuthFetch";
import type { Project } from "@/types/project";

interface ProjectContextType {
  projects: Project[];
  loading: boolean;

  // Dashboard metrics
  activeCount: number;
  archivedCount: number;
  totalCount: number;

  getProjects: () => Promise<void>;
  archiveProject: (id: string) => Promise<void>;
  unarchiveProject: (id: string) => Promise<void>;
  restoreProject: (id: string) => Promise<void>;
  updateLocalProject: (project: Project) => void;

  createProject: (
    name: string,
    regulation: string,
    status: string,
    description?: string | null
  ) => Promise<Project>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const authFetch = useAuthFetch();
  const { isAuthenticated } = useAuth();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  /* -------------------------------------------------------
   * LOAD PROJECTS
   * ----------------------------------------------------- */
  const getProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch("/api/projects");
      const body = await res.json();

      if (res.ok && Array.isArray(body.projects)) {
        setProjects(body.projects);
      }
    } catch (err) {
      console.error("Failed to load projects:", err);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (isAuthenticated) getProjects();
  }, [isAuthenticated, getProjects]);

  /* -------------------------------------------------------
   * DERIVED COUNTS
   * ----------------------------------------------------- */
  const activeCount = useMemo(
    () => projects.filter((p) => !p.archived).length,
    [projects]
  );

  const archivedCount = useMemo(
    () => projects.filter((p) => p.archived).length,
    [projects]
  );

  const totalCount = useMemo(() => projects.length, [projects]);

  /* -------------------------------------------------------
   * LOCAL UPDATE (used after API PATCH)
   * ----------------------------------------------------- */
  const updateLocalProject = useCallback((project: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === project.id ? project : p)));
  }, []);

  /* -------------------------------------------------------
   * ARCHIVE (DELETE → archived: true)
   * ----------------------------------------------------- */
  const archiveProject = useCallback(
    async (id: string) => {
      const previous = [...projects];

      // optimistic UI
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, archived: true } : p))
      );

      try {
        const res = await authFetch(`/api/projects/${id}`, {
          method: "DELETE",
        });
        const body = await res.json();

        if (!res.ok) throw new Error(body.error);
      } catch (err) {
        console.error("Archive failed:", err);
        setProjects(previous); // revert
        throw err;
      }
    },
    [authFetch, projects]
  );

  /* -------------------------------------------------------
   * UNARCHIVE (PATCH → archived: false)
   * ----------------------------------------------------- */
  const unarchiveProject = useCallback(
    async (id: string) => {
      const previous = [...projects];

      // optimistic UI
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, archived: false } : p))
      );

      try {
        const res = await authFetch(`/api/projects/${id}/unarchive`, {
          method: "PATCH",
        });

        const body = await res.json();
        if (!res.ok) throw new Error(body.error);
      } catch (err) {
        console.error("Unarchive failed:", err);
        setProjects(previous); // revert
        throw err;
      }
    },
    [authFetch, projects]
  );

  const restoreProject = useCallback(
    async (id: string) => {
      try {
        await unarchiveProject(id);
      } catch (err) {
        throw err;
      }
    },
    [unarchiveProject]
  );

  /* -------------------------------------------------------
   * CREATE PROJECT
   * ----------------------------------------------------- */
  const createProject = useCallback(
    async (
      name: string,
      regulation: string,
      status: string,
      description: string | null = null
    ): Promise<Project> => {
      const res = await authFetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          regulation_key: regulation,
          status,
          description,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create project");
      }

      // Add new project to top of the list
      setProjects((prev) => [data.project, ...prev]);

      return data.project;
    },
    [authFetch]
  );

  /* -------------------------------------------------------
   * PROVIDER VALUE
   * ----------------------------------------------------- */
  return (
    <ProjectContext.Provider
      value={{
        projects,
        loading,
        activeCount,
        archivedCount,
        totalCount,
        getProjects,
        updateLocalProject,
        archiveProject,
        unarchiveProject,
        restoreProject,
        createProject,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjectContext() {
  const ctx = useContext(ProjectContext);
  if (!ctx)
    throw new Error("useProjectContext must be used within a ProjectProvider");
  return ctx;
}
