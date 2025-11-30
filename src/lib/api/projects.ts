import { AuthFetch } from "./useAuthFetch";
import type {
  CreateProjectPayload,
  UpdateProjectPayload,
} from "@/types/project";
import type { Project } from "@/types/project";
import { ApiResponse } from "./api.types";

export async function apiGetProjects(
  authFetch: AuthFetch
): Promise<ApiResponse<Project[]>> {
  const res = await authFetch("/api/projects");
  const body = await res.json();

  if (!res.ok) {
    return { ok: false, error: body?.error || "Failed to load projects" };
  }

  return { ok: true, data: body.projects ?? [] };
}

export async function apiCreateProject(
  authFetch: AuthFetch,
  payload: CreateProjectPayload
): Promise<ApiResponse<Project>> {
  const res = await authFetch("/api/projects", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  const body = await res.json();

  if (!res.ok) {
    return { ok: false, error: body?.error || "Failed to create project" };
  }

  return { ok: true, data: body.project };
}

export async function apiGetProject(
  authFetch: AuthFetch,
  id: string
): Promise<ApiResponse<Project>> {
  const res = await authFetch(`/api/projects/${id}`, {
    method: "GET",
  });
  const body = await res.json();
  if (!res.ok) {
    return { ok: false, error: body?.error || "Project not found" };
  }
  return { ok: true, data: body.project };
}

export async function apiUpdateProject(
  authFetch: AuthFetch,
  id: string,
  payload: UpdateProjectPayload
): Promise<ApiResponse<Project>> {
  const res = await authFetch(`/api/projects/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

  const body = await res.json();

  if (!res.ok) {
    return { ok: false, error: body?.error || "Failed to update project" };
  }
  return { ok: true, data: body.project };
}

export async function apiArchiveProject(
  authFetch: AuthFetch,
  id: string
): Promise<ApiResponse<Project>> {
  const res = await authFetch(`/api/projects/${id}`, { method: "DELETE" });
  const body = await res.json();

  if (!res.ok) {
    return { ok: false, error: body?.error || "Failed to archive project" };
  }

  return { ok: true, data: body.project };
}

export async function apiUnarchiveProject(
  authFetch: AuthFetch,
  id: string
): Promise<ApiResponse<Project>> {
  const res = await authFetch(`/api/projects/${id}/unarchive`, {
    method: "PATCH",
  });
  const body = await res.json();

  if (!res.ok) {
    return { ok: false, error: body?.error || "Failed to unarchive project" };
  }
  return { ok: true, data: body.project };
}
