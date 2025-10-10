import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { GET, DELETE, PATCH } from "../route";
import { createSupabaseMock } from "@/test-utils/mockSupabase";

let supabaseMock: ReturnType<typeof createSupabaseMock>;

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockReturnValue({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

// Mock returns the SAME instance every time
vi.mock("@/utils/supabase/server", () => ({
  createClient: vi.fn(() => supabaseMock),
}));

beforeAll(() => {
  // ✅ Initialize the mock client once for the entire suite
  supabaseMock = createSupabaseMock();
  console.log("🧪 Supabase mock initialized before all tests");
});

afterAll(() => {
  // ✅ Cleanup after the entire suite
  vi.clearAllMocks();
  console.log("🧹 All tests complete, mocks cleared");
});

beforeEach(() => {
  supabaseMock.auth.__reset();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("/api/checklists/[id]", () => {
  describe("GET /api/checklists/:id", () => {
    it("returns the checklist with a 200 status", async () => {
      const fakeChecklist = {
        id: "123",
        user_id: "user1",
        items: [{ task: "Task 1", done: false }],
      };

      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });
      supabaseMock.seed("checklists", {
        data: fakeChecklist,
        error: null,
      });

      const req = new Request("http://localhost/api/checklists/123", {
        method: "GET",
        headers: { Authorization: "Bearer fake-token" },
      });
      const res = await GET(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data).toEqual({
        id: "123",
        user_id: "user1",
        items: [{ task: "Task 1", done: false }],
      });
    });

    it("returns 401 if user is not logged in", async () => {
      const fakeChecklist = [
        {
          id: "123",
          user_id: "user1",
          items: [{ task: "Task 1", done: false }],
        },
      ];

      supabaseMock.seedAuth({ data: { user: null, session: null } });
      supabaseMock.seed("checklists", {
        data: fakeChecklist,
        error: null,
      });

      const req = new Request("http://localhost/api/checklists/123");
      const res = await GET(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(401);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Unauthorized");
    });

    it("returns 403 if user does not own the checklist", async () => {
      const fakeChecklist = {
        id: "123",
        user_id: "user2",
        items: [{ task: "Task 1", done: false }],
      };

      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });
      supabaseMock.seed("checklists", {
        data: fakeChecklist,
        error: null,
      });

      const req = new Request("http://localhost/api/app/checklists/123");
      const res = await GET(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(403);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Forbidden");
    });

    it("returns 404 if checklist is not found", async () => {
      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });
      supabaseMock.seed("checklists", {
        data: null,
        error: null,
      });

      const req = new Request("http://localhost/api/app/checklists/123");
      const res = await GET(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(404);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Checklist not found");
    });

    it("returns 500 if there is an unexpected DB error", async () => {
      supabaseMock.seedAuth({
        data: { user: { id: "user1" }, session: null },
      });

      // Data is non-null, error triggers 500 branch
      supabaseMock.seed("checklists", {
        data: {
          id: "123",
          user_id: "user1",
          items: [{ task: "Task 1", done: false }],
        },
        error: "Database connection failed",
      });

      const req = new Request("http://localhost/api/app/checklists/123");
      const res = await GET(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Database connection failed");
    });
  });

  describe("DELETE /api/checklists/:id", () => {
    it("deletes checklist successfully", async () => {
      const fakeChecklist = {
        id: "123",
        user_id: "user1",
        items: [{ task: "Task 1", done: false }],
      };

      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });
      supabaseMock.seed("checklists", {
        data: fakeChecklist,
        error: null,
      });

      const req = new Request("http://localhost/api/app/checklists/123");
      const res = await DELETE(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
    });

    it("returns 401 if not logged in", async () => {
      supabaseMock.seedAuth({ data: { user: null, session: null } });
      supabaseMock.seed("checklists", {
        data: null,
        error: "Unauthorized",
      });

      const req = new Request("http://localhost/api/app/checklists/123");
      const res = await DELETE(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(401);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Unauthorized");
    });

    it("returns 403 if user does not own the checklist", async () => {
      const fakeChecklist = {
        id: "123",
        user_id: "user2",
        items: [{ task: "Task 1", done: false }],
      };

      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });
      supabaseMock.seed("checklists", {
        data: fakeChecklist,
        error: null,
      });

      const req = new Request("http://localhost/api/app/checklists/[id]");
      const res = await DELETE(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(403);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Forbidden");
    });

    it("returns 404 if checklist not found", async () => {
      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });
      supabaseMock.seed("checklists", {
        data: null,
        error: null,
      });

      const req = new Request("http://localhost/api/app/checklists/123");
      const res = await DELETE(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(404);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Checklist not found");
    });

    it("returns 500 for unexpected errors", async () => {
      supabaseMock.seedAuth({
        data: { user: { id: "user1" }, session: null },
      });

      // Data is non-null, error triggers 500 branch
      supabaseMock.seed("checklists", {
        data: {
          id: "123",
          user_id: "user1",
          items: [{ task: "Task 1", done: false }],
        },
        error: "Unexpected error",
      });

      const req = new Request("http://localhost/api/app/checklists/123");
      const res = await DELETE(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Unexpected error");
    });
  });
  describe("PATCH /api/checklists/:id", () => {
    it("updates a checklist successfully and returns 200", async () => {
      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });

      const updatedChecklist = {
        id: "123",
        user_id: "user1",
        title: "Updated Title",
        summary: "Updated summary",
        items: [{ task: "Task 1", done: true }],
      };

      // ✅ Ownership verification + update both use the seeded table
      supabaseMock.seed("checklists", { data: updatedChecklist, error: null });

      const req = new Request("http://localhost/api/checklists/123", {
        method: "PATCH",
        headers: { Authorization: "Bearer fake-token" },
        body: JSON.stringify({
          title: "Updated Title",
          summary: "Updated summary",
          items: [{ task: "Task 1", done: true }],
        }),
      });

      const res = await PATCH(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.title).toBe("Updated Title");
    });

    it("returns 401 when user is not authenticated", async () => {
      supabaseMock.seedAuth({ data: { user: null, session: null } });

      const req = new Request("http://localhost/api/checklists/123", {
        method: "PATCH",
        headers: { Authorization: "Bearer fake-token" },
        body: JSON.stringify({ title: "Should not work" }),
      });

      const res = await PATCH(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(401);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Unauthorized");
    });

    it("returns 403 when user does not own the checklist", async () => {
      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });

      supabaseMock.seed("checklists", {
        data: { id: "123", user_id: "user2" },
        error: null,
      });

      const req = new Request("http://localhost/api/checklists/123", {
        method: "PATCH",
        headers: { Authorization: "Bearer fake-token" },
        body: JSON.stringify({ title: "Malicious update" }),
      });

      const res = await PATCH(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(403);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Forbidden");
    });

    it("returns 404 when checklist is not found", async () => {
      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });

      supabaseMock.seed("checklists", {
        data: null,
        error: { code: "PGRST116" },
      });

      const req = new Request("http://localhost/api/checklists/999", {
        method: "PATCH",
        headers: { Authorization: "Bearer fake-token" },
        body: JSON.stringify({ title: "Nonexistent" }),
      });

      const res = await PATCH(req, { params: Promise.resolve({ id: "999" }) });
      const json = await res.json();

      expect(res.status).toBe(404);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Checklist not found");
    });

    it("returns 500 when database update fails", async () => {
      // ✅ Simulate authenticated user
      supabaseMock.seedAuth({
        data: { user: { id: "user1" }, session: null },
      });

      // ✅ Ownership check succeeds (first select query)
      supabaseMock.seedMethod("checklists", "select", {
        data: { id: "123", user_id: "user1" },
        error: null,
      });

      // ✅ Update fails (second query)
      supabaseMock.seedMethod("checklists", "update", {
        data: null,
        error: { message: "Update failed" },
      });

      const req = new Request("http://localhost/api/checklists/123", {
        method: "PATCH",
        headers: { Authorization: "Bearer fake-token" },
        body: JSON.stringify({ title: "Broken update" }),
      });

      const res = await PATCH(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Update failed");
    });
  });
});
