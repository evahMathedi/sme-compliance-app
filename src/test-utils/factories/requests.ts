import { createSupabaseMock } from "../mockSupabase";

let supabaseMock: ReturnType<typeof createSupabaseMock> = createSupabaseMock();

/**
 * Helper to make a GET request to fetch all checklists
 */
export async function makeGetAllChecklistsRequest({
  handler,
  authUser,
  checklists, // array of checklists to seed
}: {
  handler: (req: Request) => Promise<Response>;
  authUser?: { id: string } | null;
  checklists?: { data?: any; error?: any };
}) {
  if (authUser !== undefined) supabaseMock.seedAuth({ user: authUser });
  if (checklists) supabaseMock.seed("checklists", checklists);

  const req = new Request("http://localhost/api/checklists", {
    method: "GET",
  });

  const res = await handler(req);
  const json = await res.json();
  return { res, json };
}

/**
 * Helper to make a GET request to any route handler
 */
export async function makeGetChecklistRequest({
  handler,
  authUser,
  checklist,
  paramsId = "123", // default ID
}: {
  handler: (
    req: Request,
    opts: { params: { id: string } }
  ) => Promise<Response>;
  authUser?: { id: string } | null;
  checklist?: { data?: any; error?: any };
  paramsId?: string;
}) {
  if (authUser !== undefined) supabaseMock.seedAuth({ user: authUser });
  if (checklist) supabaseMock.seed("checklists", checklist);

  const req = new Request(`http://localhost/api/checklists/${paramsId}`, {
    method: "GET",
  });

  const res = await handler(req, { params: { id: paramsId } });
  const json = await res.json();
  return { res, json };
}

/**
 * Helper to make a DELETE request
 */
export async function makeDeleteChecklistRequest({
  handler,
  authUser,
  checklist,
  paramsId = "123",
}: {
  handler: (
    req: Request,
    opts: { params: { id: string } }
  ) => Promise<Response>;
  authUser?: { id: string } | null;
  checklist?: { data?: any; error?: any };
  paramsId?: string;
}) {
  if (authUser !== undefined) supabaseMock.seedAuth({ user: authUser });
  if (checklist) supabaseMock.seed("checklists", checklist);

  const req = new Request(`http://localhost/api/checklists/${paramsId}`, {
    method: "DELETE",
  });

  const res = await handler(req, { params: { id: paramsId } });
  const json = await res.json();
  return { res, json };
}

/**
 * Helper to make a POST request to create a checklist
 */
export async function makePostChecklistRequest({
  handler,
  authUser,
  body,
  error, // optional Supabase error to simulate
}: {
  handler: (req: Request) => Promise<Response>;
  authUser?: { id: string } | null;
  body?: any;
  error?: { message: string } | null;
}) {
  if (authUser !== undefined) supabaseMock.seedAuth({ user: authUser });

  if (error) {
    // Seed the "checklists" table to simulate a database error
    supabaseMock.seed("checklists", { data: null, error });
  }

  const req = new Request("http://localhost/api/checklists", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });

  const res = await handler(req);
  const json = await res.json();

  return { res, json };
}

/**
 * Helper to make a POST request to the toggle checklist route
 */
export async function makePostToggleRequest({
  handler,
  authUser,
  checklist,
  paramsId = "123",
}: {
  handler: (
    req: Request,
    opts: { params: { id: string } }
  ) => Promise<Response>;
  authUser?: { id: string } | null;
  checklist?: { data?: any; error?: any };
  paramsId?: string;
}) {
  if (authUser !== undefined) supabaseMock.seedAuth({ user: authUser });
  if (checklist) supabaseMock.seed("checklists", checklist);

  const req = new Request(
    `http://localhost/api/checklists/${paramsId}/toggle`,
    {
      method: "POST",
    }
  );

  const res = await handler(req, { params: { id: paramsId } });
  const json = await res.json();
  return { res, json };
}

/**
 * Helper to make a POST request to bulk-toggle the checklist route
 */
export async function makePostBulkToggleRequest({
  handler,
  authUser,
  rpcResponse,
  body,
}: {
  handler: (req: Request) => Promise<Response>;
  authUser?: { id: string } | null;
  rpcResponse?: { data?: any; error?: any };
  body?: any;
}) {
  // Seed logged-in user
  if (authUser !== undefined) supabaseMock.seedAuth({ user: authUser });

  // Seed the RPC call
  if (rpcResponse) {
    supabaseMock.rpc("bulk_toggle_items", rpcResponse);
  }

  const req = new Request("http://localhost/api/checklists/bulk-toggle", {
    method: "POST",
    body: JSON.stringify(body),
  });

  const res = await handler(req);
  const json = await res.json();
  return { res, json };
}

/**
 * Helper to make a PATCH request
 */
export async function makePatchChecklistRequest({
  handler,
  authUser,
  body,
  paramsId = "123",
}: {
  handler: (
    req: Request,
    opts: { params: { id: string } }
  ) => Promise<Response>;
  authUser?: { id: string } | null;
  body?: any;
  paramsId?: string;
}) {
  if (authUser !== undefined) supabaseMock.seedAuth({ user: authUser });

  const req = new Request(`http://localhost/api/checklists/${paramsId}`, {
    method: "PATCH",
    body: JSON.stringify(body || {}),
    headers: { "Content-Type": "application/json" },
  });

  const res = await handler(req, { params: { id: paramsId } });
  const json = await res.json();
  return { res, json };
}

export { supabaseMock };
