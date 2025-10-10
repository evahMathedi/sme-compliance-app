import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { POST } from "../route";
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

describe("Checklist APIs", () => {
  describe("POST /api/checklists/bulk-toggle", () => {
    it("returns 200 and toggled items when successful", async () => {
      // ✅ simulate authenticated user
      supabaseMock.seedAuth({
        data: { user: { id: "user1" }, session: null },
      });

      // Fake checklist ownership check
      supabaseMock.seed("checklists", {
        data: { id: "123", user_id: "user1" },
        error: null,
      });

      // Mock rpc call
      (supabaseMock.rpc as any) = vi.fn(async () => ({
        data: {
          id: "123",
          user_id: "user1",
          items: [
            { task: "Task 1", done: true },
            { task: "Task 2", done: true },
          ],
        },
        error: null,
      }));

      const req = new Request("http://localhost/api/checklists/bulk-toggle", {
        method: "POST",
        headers: { Authorization: "Bearer fake-token" },
        body: JSON.stringify({ checklistId: "123", done: true }),
      });

      const res = await POST(req);
      const json = await res.json();
      console.log("Json data: ", json.data);

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.items.every((i: any) => i.done)).toBe(true);
    });

    it("returns 500 when request body is invalid JSON", async () => {
      // ✅ simulate authenticated user
      supabaseMock.seedAuth({
        data: { user: { id: "user1" }, session: null },
      });

      // Fake checklist ownership check
      supabaseMock.seed("checklists", {
        data: { id: "123", user_id: "user1" },
        error: null,
      });

      // Mock rpc call
      (supabaseMock.rpc as any) = vi.fn(async () => ({
        data: null,
        error: null,
      }));

      const badJson = "{ checklistId: '123', updates: [}";
      const req = new Request("http://localhost/api/checklists/bulk-toggle", {
        method: "POST",
        headers: { Authorization: "Bearer fake-token" },
        body: badJson,
      });

      const res = await POST(req);
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Internal server error");
    });

    it("returns 500 when RPC fails", async () => {
      // ✅ simulate authenticated user
      supabaseMock.seedAuth({
        data: { user: { id: "user1" }, session: null },
      });

      (supabaseMock.rpc as any).mockResolvedValue({
        data: null,
        error: { message: "Database error" },
      });

      const body = JSON.stringify({
        checklistId: "123",
        done: true,
      });

      const req = new Request("http://localhost/api/checklists/bulk-toggle", {
        method: "POST",
        headers: { Authorization: "Bearer fake-token" },
        body: body,
      });

      const res = await POST(req);
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Database error");
    });
  });
});
