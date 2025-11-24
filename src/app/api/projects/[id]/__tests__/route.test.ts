import {
  describe,
  it,
  expect,
  beforeEach,
  vi,
  beforeAll,
  afterEach,
} from "vitest";
import { NextRequest } from "next/server";
import { GET, PATCH, DELETE } from "../route";
import { createSupabaseMock } from "@/test-utils/mockSupabase";
import { verifyAccessTokenEdge } from "@/utils/auth/verifyAccessTokenEdge";

// --- Supabase + routeClient mocking setup ---
let supabaseMock: ReturnType<typeof createSupabaseMock>;

vi.mock("@/utils/supabase/routeClient", () => ({
  createSupabaseRouteClient: vi.fn(async () => supabaseMock),
}));

vi.mock("@/utils/auth/verifyAccessTokenEdge", () => ({
  verifyAccessTokenEdge: vi.fn(),
}));

beforeAll(() => {
  supabaseMock = createSupabaseMock();
});

beforeEach(() => {
  supabaseMock.auth.__reset();
  vi.clearAllMocks();

  (verifyAccessTokenEdge as import("vitest").Mock).mockReturnValue({
    sub: "user-123",
    email: "test@example.com",
    role: "user",
    email_verified: true,
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("/api/projects/[id]", () => {
  // ───────────────────────────────
  // GET /api/projects/[id]
  // ───────────────────────────────
  it("returns 401 if no token provided", async () => {
    const req = new NextRequest("http://localhost/api/projects/p1");
    const res = await GET(req, { params: Promise.resolve({ id: "p1" }) });
    expect(res.status).toBe(401);
  });
  it("returns project via RPC get_project_by_id", async () => {
    const fakeProject = {
      id: "p1",
      name: "GDPR Audit",
      created_by: "user-123",
    };
    supabaseMock.rpc.mockResolvedValueOnce({
      data: fakeProject,
      error: null,
    });
    const req = new NextRequest("http://localhost/api/projects/p1", {
      headers: { authorization: "Bearer token" },
    });
    const res = await GET(req, { params: Promise.resolve({ id: "p1" }) });
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.project).toMatchObject(fakeProject);
    expect(supabaseMock.rpc).toHaveBeenCalledWith("get_project_by_id", {
      p_id: "p1",
    });
  });
  it("returns 404 when project not found", async () => {
    supabaseMock.rpc.mockResolvedValueOnce({ data: null, error: null });
    const req = new NextRequest("http://localhost/api/projects/p404", {
      headers: { authorization: "Bearer token" },
    });
    const res = await GET(req, { params: Promise.resolve({ id: "p404" }) });
    expect(res.status).toBe(404);
  });
  // ───────────────────────────────
  // PATCH /api/projects/[id]
  // ───────────────────────────────
  it("updates project successfully via update_project RPC", async () => {
    const updatedProject = {
      id: "p1",
      name: "Updated Compliance Tracker",
      status: "in_progress",
      regulation_key: "GDPR",
    };
    supabaseMock.rpc.mockResolvedValueOnce({
      data: updatedProject,
      error: null,
    });
    const req = new NextRequest("http://localhost/api/projects/p1", {
      method: "PATCH",
      headers: { authorization: "Bearer token" },
      body: JSON.stringify({
        name: "Updated Compliance Tracker",
        status: "in_progress",
        regulation_key: "GDPR",
      }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: "p1" }) });
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.project).toMatchObject(updatedProject);
    expect(supabaseMock.rpc).toHaveBeenCalledWith("update_project", {
      p_id: "p1",
      p_name: "Updated Compliance Tracker",
      p_status: "in_progress",
      p_regulation: "GDPR",
    });
  });

  it("returns 400 when status is not one of the allowed values", async () => {
    const req = new NextRequest("http://localhost/api/projects/p1", {
      method: "PATCH",
      headers: { authorization: "Bearer token" },
      body: JSON.stringify({
        status: "totally_invalid_status",
      }),
    });

    const res = await PATCH(req, { params: Promise.resolve({ id: "p1" }) });
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body.error).toMatch(/Invalid status/i);
    expect(supabaseMock.rpc).not.toHaveBeenCalled();
  });
  it("returns 400 when regulation_key is not one of the allowed values", async () => {
    const req = new NextRequest("http://localhost/api/projects/p1", {
      method: "PATCH",
      headers: { authorization: "Bearer token" },
      body: JSON.stringify({
        regulation_key: "INVALID_REG_CODE",
      }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: "p1" }) });
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body.error).toMatch(/Invalid regulation/i);
    expect(supabaseMock.rpc).not.toHaveBeenCalled();
  });

  it("returns 500 if RPC update_project fails", async () => {
    supabaseMock.rpc.mockResolvedValueOnce({
      data: null,
      error: { message: "DB update failed" },
    });
    const req = new NextRequest("http://localhost/api/projects/p1", {
      method: "PATCH",
      headers: { authorization: "Bearer token" },
      body: JSON.stringify({ name: "Failing Update" }),
    });

    const res = await PATCH(req, { params: Promise.resolve({ id: "p1" }) });
    const body = await res.json();
    expect(res.status).toBe(500);
    expect(body.error).toMatch(/DB update failed/);
  });
  // ───────────────────────────────
  // DELETE /api/projects/[id]
  // ───────────────────────────────
  it("archives project successfully via archive_project RPC", async () => {
    const archivedProject = {
      id: "p1",
      name: "GDPR Project",
      archived: true,
    };

    supabaseMock.rpc.mockResolvedValueOnce({
      data: archivedProject,
      error: null,
    });

    const req = new NextRequest("http://localhost/api/projects/p1", {
      method: "DELETE",
      headers: { authorization: "Bearer token" },
    });

    const res = await DELETE(req, { params: Promise.resolve({ id: "p1" }) });
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.project).toMatchObject(archivedProject);
    expect(supabaseMock.rpc).toHaveBeenCalledWith("archive_project", {
      p_id: "p1",
    });
  });

  it("returns 500 if archive_project RPC fails", async () => {
    supabaseMock.rpc.mockResolvedValueOnce({
      data: null,
      error: { message: "DB update failed" },
    });

    const req = new NextRequest("http://localhost/api/projects/p1", {
      method: "DELETE",
      headers: { authorization: "Bearer token" },
    });

    const res = await DELETE(req, { params: Promise.resolve({ id: "p1" }) });
    const body = await res.json();
    expect(res.status).toBe(500);
    expect(body.error).toMatch(/DB update failed/);
  });
});
