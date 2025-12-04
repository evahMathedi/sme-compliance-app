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
import type { RegulationKey, ProjectStatus } from "@/types/project";
import {
  apiGetProjects,
  apiCreateProject,
  apiUnarchiveProject,
  apiArchiveProject,
} from "@/lib/api/projects";
import { mapApiError } from "@/lib/api/apiErrorMapper";
import { withRetry } from "@/lib/api/withRetry";

interface ProjectContextType {
  projects: Project[];
  loading: boolean;
  error: string | null;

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
    regulation_id: string,
    status: ProjectStatus,
    description?: string | null
  ) => Promise<Project>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const authFetch = useAuthFetch();
  const { isAuthenticated, isLoading } = useAuth();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* -------------------------------------------------------
   * LOAD PROJECTS
   * ----------------------------------------------------- */
  const getProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await withRetry(() => apiGetProjects(authFetch), 2);

      if (!res?.ok) {
        throw new Error(res.error || "Failed to fetch projects");
      }

      if (!Array.isArray(res.data)) {
        console.error("Invalid projects payload:", res.data);
        throw new Error("Invalid project response from server");
      }

      setProjects(res.data);
      setError(null);
    } catch (err) {
      const mapped = mapApiError(err);
      setError(mapped.message);
      console.error("getProjects failed:", mapped);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      getProjects();
    }
  }, [isAuthenticated, isLoading, getProjects]);

  /* -------------------------------------------------------
   * DERIVED COUNTS
   * ----------------------------------------------------- */
  const activeCount = useMemo(
    () =>
      Array.isArray(projects) ? projects.filter((p) => !p.archived).length : 0,
    [projects]
  );

  const archivedCount = useMemo(
    () =>
      Array.isArray(projects) ? projects.filter((p) => p.archived).length : 0,
    [projects]
  );

  const totalCount = useMemo(
    () => (Array.isArray(projects) ? projects.length : 0),
    [projects]
  );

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
      const previous = Array.isArray(projects) ? [...projects] : [];

      // optimistic UI
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, archived: true } : p))
      );

      try {
        const res = await withRetry(() => apiArchiveProject(authFetch, id), 2);

        if (!res.ok) {
          throw new Error(res.error);
        }

        // ✅ sync with server truth
        updateLocalProject(res.data);
      } catch (err) {
        const mapped = mapApiError(err);
        console.error("Archive failed:", mapped);
        setProjects(previous); // ✅ revert on failure
        throw mapped;
      }
    },
    [authFetch, projects, updateLocalProject]
  );

  /* -------------------------------------------------------
   * UNARCHIVE (PATCH → archived: false)
   * ----------------------------------------------------- */
  const unarchiveProject = useCallback(
    async (id: string) => {
      const previous = Array.isArray(projects) ? [...projects] : [];

      // optimistic UI
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? { ...p, archived: false } : p))
      );

      try {
        const res = await withRetry(
          () => apiUnarchiveProject(authFetch, id),
          2
        );

        if (!res.ok) {
          throw new Error(res.error);
        }

        // keep local state in sync with server truth
        updateLocalProject(res.data);
      } catch (err) {
        const mapped = mapApiError(err);
        console.error("Unarchive failed:", mapped);
        setProjects(previous); // revert
        throw mapped;
      }
    },
    [authFetch, projects, updateLocalProject]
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
      regulation_id: string,
      status: ProjectStatus,
      description: string | null = null
    ): Promise<Project> => {
      const payload = {
        name,
        regulation_id,
        status,
        description,
      };
      try {
        const res = await apiCreateProject(authFetch, payload);

        if (!res.ok) {
          throw new Error(res.error);
        }

        // Add new project to top of the list
        setProjects((prev) => [res.data, ...prev]);
        return res.data;
      } catch (err) {
        const mapped = mapApiError(err);
        console.error("Create failed:", mapped);

        // CRITICAL: rethrow so Promise<Propject> is never violated
        throw mapped;
      }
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
        error,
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
