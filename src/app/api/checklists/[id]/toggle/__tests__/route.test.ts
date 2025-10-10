import { createSupabaseMock } from "@/test-utils/mockSupabase";
import { POST } from "../route";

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

describe("/api/checklists/[id]/toggle", () => {
  describe("POST /api/checklists/:id/toggle", () => {
    it("returns 200 and toggled items when successful", async () => {
      const fakeChecklist = {
        id: "123",
        user_id: "user1",
        items: [
          { task: "Task 1", done: false },
          { task: "Task 2", done: true },
        ],
      };

      console.log("The fake checklist: ", fakeChecklist);

      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });
      supabaseMock.seed("checklists", {
        data: fakeChecklist,
        error: null,
      });

      const req = new Request("http://localhost/api/checklists/123", {
        method: "POST",
        headers: { Authorization: "Bearer fake-token" },
        body: JSON.stringify({
          itemIndex: 0,
          done: true,
        }),
      });

      const res = await POST(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.items[0].done).toBe(true);
    });

    it("returns 401 if user is not authenticated", async () => {
      const fakeChecklist = [
        {
          id: "123",
          user_id: "user1",
          items: [{ task: "Task 1", done: false }],
        },
      ];

      //no user seeded
      supabaseMock.seed("checklists", {
        data: fakeChecklist,
        error: null,
      });

      const req = new Request("http://localhost/api/checklists/123", {
        method: "POST",
        headers: { Authorization: "Bearer fake-token" },
        body: JSON.stringify({
          itemIndex: 0,
          done: true,
        }),
      });
      const res = await POST(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(401);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Unauthorized");
    });

    it("returns 403 if user does not own the checklist", async () => {
      const fakeChecklist = {
        id: "123",
        user_id: "otherUser",
        items: [{ task: "Task 1", done: false }],
      };

      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });
      supabaseMock.seed("checklists", { data: fakeChecklist, error: null });

      const req = new Request("http://localhost/api/checklists/123", {
        method: "POST",
        headers: { Authorization: "Bearer fake-token" },
        body: JSON.stringify({
          itemIndex: 0,
          done: true,
        }),
      });
      const res = await POST(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(403);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Forbidden");
    });

    it("returns 404 if checklist is not found", async () => {
      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });

      supabaseMock.seed("checklists", {
        data: null,
        error: { code: "PGRST116" },
      });

      const req = new Request("http://localhost/api/checklists/123", {
        method: "POST",
        headers: { Authorization: "Bearer fake-token" },
        body: JSON.stringify({
          itemIndex: 0,
          done: true,
        }),
      });

      const res = await POST(req, { params: Promise.resolve({ id: "999" }) });
      const json = await res.json();

      expect(res.status).toBe(404);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Checklist not found");
    });

    it("returns 500 if Supabase fetch fails", async () => {
      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });

      // Seed the SELECT call specifically to simulate a DB failure
      supabaseMock.seedMethod("checklists", "select", {
        data: { id: "123", user_id: "user1" },
        error: null,
      });

      // ✅ Update fails (second query)
      supabaseMock.seedMethod("checklists", "update", {
        data: null,
        error: { message: "Internal server error" },
      });

      const req = new Request("http://localhost/api/checklists/123", {
        method: "POST",
        headers: { Authorization: "Bearer fake-token" },
        body: JSON.stringify({
          itemIndex: 0,
          done: true,
        }),
      });

      const res = await POST(req, { params: Promise.resolve({ id: "123" }) });
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.error).toBe("Internal server error");
    });
  });
});
