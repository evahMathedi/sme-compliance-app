import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import ProjectDetailPage from "../page";
// Provide auth-aware fetch mock that delegates to global fetch (typed)
vi.mock("@/lib/api/useAuthFetch", () => ({
  useAuthFetch: () => (input: RequestInfo | URL, init?: RequestInit) => fetch(input, init),
}));

// Mock router
const routerPushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: routerPushMock }),
  useParams: () => ({ id: "p1" }),
}));

// Stub fetch for GET + PATCH + DELETE
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

beforeEach(() => {
  mockFetch.mockReset();
  routerPushMock.mockReset();
});

describe("ProjectDetailPage", () => {
  it("shows loading state first", () => {
    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({}), { status: 200 })
    );
    render(<ProjectDetailPage />);
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it("loads project and renders detail card", async () => {
    mockFetch.mockImplementation((url) => {
      if (url.includes("/api/projects/"))
        return Promise.resolve(
          new Response(
            JSON.stringify({
              project: {
                id: "p1",
                name: "GDPR",
                status: "started",
                regulation_key: null,
              },
            }),
            { status: 200 }
          )
        );
      if (url.includes("/api/enums"))
        return Promise.resolve(
          new Response(
            JSON.stringify({
              project_statuses: ["started"],
              regulation_keys: [],
            }),
            { status: 200 }
          )
        );
    });

    render(<ProjectDetailPage />);

    expect(await screen.findByText("GDPR")).toBeInTheDocument();
  });

  it("saves project changes via PATCH", async () => {
    mockFetch.mockImplementation((url, init) => {
      if (url.includes("/api/projects/") && init?.method === "PATCH") {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              project: {
                id: "p1",
                name: "Updated",
                status: "started",
                regulation_key: null,
              },
            }),
            { status: 200 }
          )
        );
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            project: {
              id: "p1",
              name: "GDPR",
              status: "started",
              regulation_key: null,
            },
          }),
          { status: 200 }
        )
      );
    });

    render(<ProjectDetailPage />);

    await screen.findByText("GDPR");

    const nameInput = screen.getByDisplayValue("GDPR") as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "Updated" } });

    const saveButton = screen.getByRole("button", { name: /save/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/projects/p1"),
        expect.objectContaining({ method: "PATCH" })
      );
    });
  });

  it("archives project via DELETE and redirects", async () => {

    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ project: { id: "p1", name: "GDPR" } }), {
        status: 200,
      })
    ); // GET
    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ project: {} }), { status: 200 })
    ); // DELETE

    render(<ProjectDetailPage />);

    await screen.findByText("GDPR");
    fireEvent.click(screen.getByRole("button", { name: /archive/i }));

    expect(routerPushMock).toHaveBeenCalledWith("/dashboard/projects");
  });
});
