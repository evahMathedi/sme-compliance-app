import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { GET, POST } from "../route";
import { createSupabaseMock } from "@/test-utils/mockSupabase";
import {
  makeGetAllChecklistsRequest,
  makePostChecklistRequest,
} from "@/test-utils/factories/requests";

let supabaseMock = createSupabaseMock();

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

beforeEach(() => {
  // Reset the auth mock state before each test
  supabaseMock.auth.__reset();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("Checklist APIs", () => {
  describe("GET /api/checklists/", () => {
    it("returns all checklists successfully with a status of 200", async () => {
      const fackeChecklists = [
        { id: "1", user_id: "user1", items: [{ text: "Task A", done: false }] },
        { id: "2", user_id: "user1", items: [{ text: "Task B", done: false }] },
      ];

      supabaseMock.seed("checklists", {
        data: fackeChecklists,
        error: null,
      });

      supabaseMock.seedAuth({ data: { user: { id: "user1" }, session: null } });

      const req = new Request("http://localhost/api/checklists");
      const res = await GET(req);
      const json = await res.json();

      const authUser = expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data).toHaveLength(2);
      expect(json.data[0].user_id).toBe("user1");
    });

    it("should return empty array when no checklists exist", async () => {
      const { res, json } = await makeGetAllChecklistsRequest({
        handler: GET,
        authUser: { id: "user1" },
        checklists: {
          data: [],
          error: null,
        },
      });

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data).toHaveLength(0);
      expect(json.data[0].user_id).toBe("user1");
    });

    it("returns 401 if user is not logged in", async () => {
      const { res, json } = await makeGetAllChecklistsRequest({
        handler: GET,
        authUser: null,
        checklists: {
          data: [],
          error: null,
        },
      });

      expect(res.status).toBe(401);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Unauthorized");
    });

    it("returns 403 if user does not own any checklists", async () => {
      const { res, json } = await makeGetAllChecklistsRequest({
        handler: GET,
        authUser: { id: "user2" },
        checklists: {
          data: [
            {
              id: "1",
              user_id: "user1",
              items: [{ text: "Task A", done: false }],
            },
          ],
          error: null,
        },
      });

      expect(res.status).toBe(403);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Forbidden");
    });

    it("returns 500 if Supabase fetch fails", async () => {
      const { res, json } = await makeGetAllChecklistsRequest({
        handler: GET,
        authUser: { id: "user1" },
        checklists: {
          data: null,
          error: { message: "DB fail" },
        },
      });

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
      expect(json.error).toBe("DB fail");
    });
  });

  describe("POST /api/checklists/", () => {
    it("should create a new checklist successfully", async () => {
      const { res, json } = await makePostChecklistRequest({
        handler: POST,
        authUser: { id: "user1" },
        body: { items: [{ text: "Task 1", done: false }] },
      });

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.user_id).toBe("user1");
      expect(json.data.items).toHaveLength(1);
    });

    it("should handle invalid request body", async () => {
      // Mock a request that rejects when calling .json()
      const invalidRequest = {
        json: vi.fn().mockRejectedValue(new Error("Invalid JSON")),
      } as any;

      const response = await POST(invalidRequest);
      const result = await response.json();

      expect(response.status).toBe(500);
      expect(result).toEqual({
        success: false,
        error: "Internal server error",
      });
    });

    it("should handle missing required fields", async () => {
      const incompleteChecklist = {
        description: "Test description",
      };

      const { res, json } = await makePostChecklistRequest({
        handler: POST,
        authUser: { id: "user1" },
        body: incompleteChecklist,
        error: {
          message: "null value in column 'title' violates non-null constraint",
        },
      });

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
      expect(json.error).toContain("not-null constraint");
    });

    it("returns 401 if user is not logged in", async () => {
      const { res, json } = await makePostChecklistRequest({
        handler: POST,
        authUser: null, // no logged-in user
        body: { items: [{ text: "Task 1", done: false }] },
      });

      expect(res.status).toBe(401);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Unauthorized");
    });

    it("returns 403 if user cannot create checklist (forbidden scenario)", async () => {
      // Example: a system where some users are not allowed to create checklists
      const { res, json } = await makePostChecklistRequest({
        handler: POST,
        authUser: { id: "user2" }, // simulate a user restricted from creating
        body: { items: [{ text: "Task 1", done: false }] },
      });

      // In your route, you would check permission and return 403 if forbidden
      expect(res.status).toBe(403);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Forbidden");
    });

    it("should handle database insertion errors", async () => {
      const newChecklist = {
        title: "New Checklist",
        items: [],
      };

      // Seed Supabase with a database error
      supabaseMock.seed("checklists", {
        error: { message: "Duplicate key violation" },
      });

      // Mock request with valid body
      const mockRequest = {
        json: vi.fn().mockResolvedValue(newChecklist),
      } as any;

      const response = await POST(mockRequest);
      const result = await response.json();

      expect(response.status).toBe(500);
      expect(result).toEqual({
        success: false,
        error: "Duplicate key violation",
      });
    });
  });
});
