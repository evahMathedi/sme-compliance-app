import { http, HttpResponse } from "msw";

type Project = (typeof mockProjects)[number];

/**
 * Mock datasets
 * These can be extended for additional UI or API tests.
 */
const mockProjects = [
  {
    id: "123",
    name: "Compliance Tracker",
    status: "active",
    regulation_key: "GDPR",
    created_at: "2024-11-01T00:00:00.000Z",
  },
  {
    id: "456",
    name: "Risk Register",
    status: "archived",
    regulation_key: "POPIA",
    created_at: "2024-10-15T00:00:00.000Z",
  },
];

const mockEnums = {
  project_statuses: ["active", "archived"],
  regulation_keys: ["GDPR", "POPIA"],
};

/**
 * HTTP handlers for MSW v2
 */
export const handlers = [
  // -------------------------------------------------
  // ✅ List projects
  // -------------------------------------------------
  http.get("/api/projects", () => {
    return HttpResponse.json({ projects: mockProjects });
  }),

  // -------------------------------------------------
  // ✅ Get project by ID
  // -------------------------------------------------
  http.get<{ id: string }>("/api/projects/:id", async ({ params }) => {
    const { id } = params;
    const found = mockProjects.find((p) => p.id === id);
    if (!found) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json({ project: found });
  }),

  // -------------------------------------------------
  // ✅ Get enums (statuses, regulation keys, etc.)
  // -------------------------------------------------
  http.get("/api/enums", () => {
    return HttpResponse.json(mockEnums);
  }),

  // -------------------------------------------------
  // ✅ Create new project
  // -------------------------------------------------
  http.post("/api/projects", async ({ request }) => {
    const body = (await request.json()) as Partial<Project>;

    const newProject: Project = {
      id: String(Date.now()),
      created_at: new Date().toISOString(),
      name: body.name ?? "Untitled Project",
      status: body.status ?? "active",
      regulation_key: body.regulation_key ?? "GDPR",
    };

    mockProjects.push(newProject);
    return HttpResponse.json({ project: newProject }, { status: 201 });
  }),

  // -------------------------------------------------
  // ✅ Update project (PATCH)
  // -------------------------------------------------
  http.patch<{ id: string }>(
    "/api/projects/:id",
    async ({ params, request }) => {
      const { id } = params;
      const body = (await request.json()) as Partial<
        (typeof mockProjects)[number]
      >;
      const index = mockProjects.findIndex((p) => p.id === id);
      if (index === -1) {
        return new HttpResponse(null, { status: 404 });
      }
      mockProjects[index] = { ...mockProjects[index], ...body };
      return HttpResponse.json({ project: mockProjects[index] });
    }
  ),

  // -------------------------------------------------
  // ✅ Archive (DELETE)
  // -------------------------------------------------
  http.delete<{ id: string }>("/api/projects/:id", ({ params }) => {
    const { id } = params;
    const project = mockProjects.find((p) => p.id === id);
    if (!project) {
      return new HttpResponse(null, { status: 404 });
    }
    project.status = "archived";
    return HttpResponse.json({ message: "Archived" });
  }),
];
