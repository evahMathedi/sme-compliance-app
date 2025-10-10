import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createSupabaseMock } from "@/test-utils/mockSupabase";
import { GET, POST } from "../route";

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

// ============================================================
// ✅ HAPPY PATH TESTS
// ============================================================

describe("Checklists API [@happy]", () => {
  describe("GET /api/checklists/", () => {
    it("should return all checklists successfully (200)", async () => {
      const fakeChecklists = [
        { id: "1", user_id: "user1", items: [{ text: "Task A", done: false }] },
      ];

      supabaseMock.seed("checklists", { data: fakeChecklists, error: null });
      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });

      const req = new Request("http://localhost/api/checklists", {
        headers: { Authorization: "Bearer fake-token" },
      });

      const res = await GET(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data).toHaveLength(1);
      expect(json.data[0].user_id).toBe("user1");
    });

    it("should return empty array when no checklists exist (200)", async () => {
      supabaseMock.seed("checklists", { data: [], error: null });
      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });

      const req = new Request("http://localhost/api/checklists", {
        headers: { Authorization: "Bearer fake-token" },
      });

      const res = await GET(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data).toHaveLength(0);
    });
  });

  describe("POST /api/checklists/", () => {
    it("should create a new checklist successfully (200)", async () => {
      const newChecklist = {
        title: "My Checklist",
        summary: "optional summary",
        items: [{ task: "Task 1", done: false }],
        user_id: "user1",
      };
      const insertedChecklist = { id: 1, ...newChecklist };

      supabaseMock.seed("checklists", { data: insertedChecklist });
      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });

      const req = new Request("http://localhost/api/checklists", {
        method: "POST",
        headers: { Authorization: "Bearer fake-token" },
        body: JSON.stringify(newChecklist),
      });

      const res = await POST(req);
      const body = await res.json();

      expect(res.status).toBe(200);
      expect(body).toEqual({
        success: true,
        data: insertedChecklist,
      });

      const tbl = supabaseMock.from("checklists");
      expect(tbl.insert).toHaveBeenCalledWith(newChecklist);
      expect(tbl.single).toHaveBeenCalled();
    });
  });
});

// ============================================================
// 🔒 AUTHORIZATION TESTS
// ============================================================

describe("Checklists API [@auth]", () => {
  it("should return 401 when user is not logged in (GET)", async () => {
    const fakeChecklists = [
      { id: "1", user_id: "user1", items: [{ text: "Task A", done: false }] },
    ];

    supabaseMock.seed("checklists", { data: fakeChecklists, error: null });
    supabaseMock.seedAuth({ data: { user: null, session: null } });

    const req = new Request("http://localhost/api/checklists", {
      headers: { Authorization: "Bearer fake-token" },
    });

    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Unauthorized");
  });

  it("should return 401 if user is not authenticated (POST)", async () => {
    supabaseMock.seedAuth({ data: { user: null, session: null } });

    const req = new Request("http://localhost/api/checklists", {
      method: "POST",
      body: JSON.stringify({
        title: "Unauthorized Checklist",
        items: [{ task: "Task 1", done: false }],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });
});

// ============================================================
// ⚠️ ERROR HANDLING TESTS
// ============================================================

describe("Checklists API [@error]", () => {
  it("should return 500 for unexpected runtime errors (GET)", async () => {
    supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });

    const originalFrom = supabaseMock.from;
    supabaseMock.from = vi.fn(() => ({
      select: vi.fn(() => {
        throw new Error("Unexpected runtime error");
      }),
    })) as any;

    const req = new Request("http://localhost/api/checklists", {
      headers: { Authorization: "Bearer fake-token" },
    });

    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Unexpected runtime error");

    supabaseMock.from = originalFrom;
  });

  it("should return 500 for network/database errors (POST)", async () => {
    supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });

    supabaseMock.seed("checklists", {
      data: null,
      error: "Internal server error",
    });

    const req = new Request("http://localhost/api/checklists", {
      method: "POST",
      headers: { Authorization: "Bearer fake-token" },
      body: JSON.stringify({
        title: "Test",
        summary: "Test",
        items: [{ task: "Task 1", done: false }],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(500);
  });
});
