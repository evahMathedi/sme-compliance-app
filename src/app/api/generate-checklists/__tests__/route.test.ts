import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "../route";
import { createSupabaseMock } from "@/test-utils/mockSupabase";
import { createOpenAIMock } from "@/test-utils/mockOpenAI";

// Create the mock ONCE at module level
let supabaseMock: ReturnType<typeof createSupabaseMock>;
let openAIMock: ReturnType<typeof createOpenAIMock>;

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockReturnValue({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

// Mock OpenAI
vi.mock("openai", () => ({
  default: vi.fn().mockImplementation(() => openAIMock),
}));

// Mock returns the SAME instance every time
vi.mock("@/utils/supabase/server", () => ({
  createClient: vi.fn(() => supabaseMock),
}));

beforeAll(() => {
  // ✅ Initialize the mock client once for the entire suite
  supabaseMock = createSupabaseMock();
  openAIMock = createOpenAIMock();
  console.log("🧪 Supabase mock initialized before all tests");
  console.log("🧪 OpenAI mock initialized before all tests");
});

afterAll(() => {
  // ✅ Cleanup after the entire suite
  vi.clearAllMocks();
  console.log("🧹 All tests complete, mocks cleared");
});

beforeEach(() => {
  supabaseMock.auth.__reset();
  openAIMock.__reset();
});

describe("POST /api/generate-checklists", () => {
  beforeEach(() => {
    supabaseMock.auth.__reset();
    openAIMock.__reset();
  });

  it("returns 201 when AI and Supabase succeed", async () => {
    // Mock authenticated user
    supabaseMock.seedAuth({
      data: { user: { id: "user1" }, session: null },
    });

    // Mock OpenAI response
    const mockAIResponse = {
      choices: [
        {
          message: {
            content: JSON.stringify({
              summary: "This regulation requires SMEs to register for VAT",
              items: [
                { task: "Register for VAT within 30 days", done: false },
                { task: "Submit monthly VAT returns", done: false },
              ],
            }),
          },
        },
      ],
    };
    openAIMock.__setMockResponse(mockAIResponse);

    // Mock database insert
    const createdChecklist = {
      id: "123",
      title: "New Checklist",
      summary: "This regulation requires SMEs to register for VAT",
      items: [
        { task: "Register for VAT within 30 days", done: false },
        { task: "Submit monthly VAT returns", done: false },
      ],
      user_id: "user123",
    };
    supabaseMock.seed("checklists", { data: createdChecklist });

    const req = new Request("http://localhost/api/generate-checklists", {
      method: "POST",
      headers: {
        Authorization: "Bearer fake-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        regulationText: "SMEs must register for VAT...",
      }),
    });

    // const response = await POST(mockRequest);
    const response = await POST(req);
    const json = await response.json();

    expect(response.status).toBe(201);
    expect(json.success).toBe(true);
    expect(json.checklist).toMatchObject(createdChecklist);

    // Verify OpenAI was called correctly
    expect(openAIMock.chat.completions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "gpt-4o-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
      })
    );
  });

  it("should return 401 for unauthenticated user", async () => {
    supabaseMock.seedAuth({
      data: { user: null, session: null },
      error: { message: "No user found" },
    });

    const req = new Request("http://localhost/api/generate-checklists", {
      method: "POST",
      headers: { Authorization: "Bearer fake-token" },
      body: JSON.stringify({ regulationText: "Some regulation text" }),
    });

    const response = await POST(req);
    const result = await response.json();

    expect(response.status).toBe(401);
    expect(result.success).toBe(false);
    expect(result.error).toBe("Unauthorized");
  });

  it("should handle empty or missing OpenAI response content", async () => {
    supabaseMock.seedAuth({
      data: { user: { id: "user123" }, session: null },
    });

    // Simulate OpenAI returning an empty message content
    openAIMock.__setMockResponse({
      choices: [{ message: {} }], // no 'content' key
    });

    const req = new Request("http://localhost/api/generate-checklists", {
      method: "POST",
      headers: {
        Authorization: "Bearer fake-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        regulationText: "SME must comply with new tax regulation.",
      }),
    });

    const response = await POST(req);
    const result = await response.json();

    expect(response.status).toBe(500);
    expect(result.success).toBe(false);
    expect(result.error).toBe("Failed to generate checklist");
  });

  it("should handle OpenAI API errors", async () => {
    supabaseMock.seedAuth({
      data: { user: { id: "user123" }, session: null },
    });

    openAIMock.__setMockError(new Error("OpenAI API rate limit exceeded"));

    const req = new Request("http://localhost/api/generate-checklists", {
      method: "POST",
      headers: {
        Authorization: "Bearer fake-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ regulationText: "Some regulation text" }),
    });

    const response = await POST(req);
    const result = await response.json();

    expect(response.status).toBe(500);
    expect(result.success).toBe(false);
    expect(result.error).toBe("Failed to generate checklist");
  });

  it("should return 400 when request body is missing or invalid JSON", async () => {
    supabaseMock.seedAuth({
      data: { user: { id: "user123" }, session: null },
    });

    // No body provided
    const req = new Request("http://localhost/api/generate-checklists", {
      method: "POST",
      headers: {
        Authorization: "Bearer fake-token",
        "Content-Type": "application/json",
      },
      // no body or empty JSON
      body: JSON.stringify({}),
    });

    const response = await POST(req);
    const result = await response.json();

    expect(response.status).toBe(400);
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/Required|Missing|invalid/i);
  });

  it("should handle invalid OpenAI response", async () => {
    supabaseMock.seedAuth({
      data: { user: { id: "user123" }, session: null },
    });

    // OpenAI returns malformed structure
    openAIMock.__setMockResponse({
      choices: [
        {
          message: {
            content: JSON.stringify({
              summary: 12345, // invalid type
              items: "not-an-array",
            }),
          },
        },
      ],
    });

    const req = new Request("http://localhost/api/generate-checklists", {
      method: "POST",
      headers: {
        Authorization: "Bearer fake-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        regulationText: "Some regulation text",
      }),
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(422);
    expect(json.success).toBe(false);
    expect(json.error).toMatch(/Expected|Invalid|structure/i);
  });

  it("should handle database insertion errors", async () => {
    supabaseMock.seedAuth({
      data: { user: { id: "user123" }, session: null },
    });

    openAIMock.__setMockResponse({
      choices: [
        {
          message: {
            content: JSON.stringify({
              summary: "Test summary",
              items: [{ task: "Do something", done: false }],
            }),
          },
        },
      ],
    });

    supabaseMock.seed("checklists", {
      data: null,
      error: { message: "Database connection failed" },
    });

    const req = new Request("http://localhost/api/generate-checklists", {
      method: "POST",
      headers: {
        Authorization: "Bearer fake-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        regulationText: "Some regulation text",
      }),
    });

    const response = await POST(req);
    const result = await response.json();

    expect(response.status).toBe(500);
    expect(result.success).toBe(false);
    expect(result.error).toContain("Database connection failed");
  });
});
