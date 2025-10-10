// src/test-utils/mockSupabase.ts
import { vi } from "vitest";

// 1️⃣ TableMock type: chainable table methods
export type TableMock<T = any> = {
  select: (...args: any[]) => TableMock<T>;
  delete: (...args: any[]) => TableMock<T>;
  insert: (...args: any[]) => TableMock<T>;
  update: (...args: any[]) => TableMock<T>;
  eq: (...args: any[]) => TableMock<T>;
  single: () => Promise<{ data: T | null; error: any }>;
  __seed: (data: T | null, error?: any) => void; // internal seed
  __seedMethod: (
    method: "select" | "update" | "insert" | "delete",
    data: T | null,
    error?: any
  ) => void; // ✅ per-method seeding
};

// AuthMock Type
export type AuthMock = {
  signInWithPassword: (params: {
    email: string;
    password: string;
  }) => Promise<{ data: { user: any } | null; error: any }>;
  signUp: (params: {
    email: string;
    password: string;
  }) => Promise<{ data: { user: any } | null; error: any }>;
  signOut: () => Promise<{ error: any }>;
  getUser: () => Promise<{ data: { user: any } | null; error: any }>;
  __setMockUser: (user: any) => void;
  __setMockError: (error: any) => void;
  __setMockUrl: (url: string | null) => void;
  __setMockSession: (session: any) => void;
  __reset: () => void;
  signInWithOAuth: (
    params: any
  ) => Promise<{ data: { url: string } | null; error: any }>;
  exchangeCodeForSession: (
    code: string
  ) => Promise<{ data: { user: any; session: any } | null; error: any }>;
};

// 2️⃣ Factory for a TableMock
export function createTableMock<T = any>(): TableMock<T> {
  let defaultResult: { data: T | null; error: any } = {
    data: null,
    error: null,
  };
  const methodResults: Record<string, { data: any; error: any }> = {};
  let lastMethod: string | null = null;
  let primaryOperation: string | null = null;

  // Declare tbl first, then assign methods
  const tbl: Partial<TableMock<T>> = {};

  // ✅ expose for debugging
  (tbl as any)._methodResults = methodResults;

  // Chain helper
  const chain = (method: string) => {
    lastMethod = method;
    if (["update", "insert", "delete"].includes(method)) {
      primaryOperation = method;
    }
    return tbl as TableMock<T>;
  };

  // Chainable query-like methods
  tbl.insert = vi.fn(() => chain("insert"));
  tbl.update = vi.fn(() => chain("update"));
  tbl.delete = vi.fn(() => chain("delete"));
  tbl.eq = vi.fn(() => tbl as TableMock<T>);

  // Handle select separately (supports `await select()`)
  tbl.select = vi.fn(() => {
    // ✅ Reset primaryOperation when starting a new select-only query
    if (!primaryOperation) {
      lastMethod = "select";
    } else {
      // If there's a primary operation, this is a .update().select() chain
      lastMethod = "select";
    }
    const chainable = tbl as TableMock<T>;
    (chainable as any).then = (resolve: any) => {
      const result = methodResults[lastMethod!] || defaultResult;
      return Promise.resolve(result).then(resolve);
    };
    return chainable;
  });

  tbl.single = vi.fn(() => {
    const method = primaryOperation || lastMethod || "select";
    const result = methodResults[method] || defaultResult;
    console.log("🧪 single() resolving for:", method, "result:", result);

    primaryOperation = null;
    lastMethod = null;
    return Promise.resolve(result);
  });

  // tbl.single = vi.fn(() => {
  //   // if update/insert/delete were seeded, prefer that over select
  //   const preferred =
  //     (methodResults.update && "update") ||
  //     (methodResults.insert && "insert") ||
  //     (methodResults.delete && "delete") ||
  //     lastMethod ||
  //     "select";

  //   const result = methodResults[preferred] || defaultResult;
  //   console.log("🧪 single() resolving for:", preferred, result);
  //   return Promise.resolve(result);
  // });

  // Generic seeding for default behavior
  tbl.__seed = (data: T | null, error?: any) => {
    defaultResult = { data, error: error || null };
  };

  // ✅ Method-specific seeding
  tbl.__seedMethod = (method: string, data: T | null, error?: any) => {
    methodResults[method] = { data, error: error || null };
  };

  return tbl as TableMock<T>;
}

// Factory for AuthMock
export function createAuthMock(): AuthMock {
  let mockUser: any = null;
  let mockError: any = null;
  let mockUrl: any = null;
  let mockSession: any = null;

  const authMock: AuthMock = {
    signInWithPassword: vi.fn().mockImplementation(() =>
      Promise.resolve({
        data: mockUser !== null ? { user: mockUser } : { user: null }, // Always return data object
        error: mockError,
      })
    ),
    signUp: vi.fn().mockImplementation(() =>
      Promise.resolve({
        data: mockUser ? { user: mockUser } : null,
        error: mockError,
      })
    ),
    signInWithOAuth: vi.fn().mockImplementation(() =>
      Promise.resolve({
        data: mockUrl ? { url: mockUrl } : null,
        error: mockError,
      })
    ),
    exchangeCodeForSession: vi.fn().mockImplementation(() =>
      Promise.resolve({
        data: mockUser ? { user: mockUser, session: mockSession } : null,
        error: mockError,
      })
    ),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    getUser: vi.fn().mockImplementation(() =>
      Promise.resolve({
        data: mockUser ? { user: mockUser } : { user: null },
        error: mockError,
      })
    ),

    // Test helpers
    __setMockUser: (user: any) => {
      mockUser = user;
    },
    __setMockError: (error: any) => {
      mockError = error;
    },
    __setMockUrl: (url: string | null) => {
      mockUrl = url;
    },
    __setMockSession: (session: any) => {
      mockSession = session;
    },
    __reset: () => {
      mockUser = null;
      mockError = null;
      mockUrl = null;
      mockSession = null;
    },
  };

  return authMock;
}

// 3️⃣ SupabaseMockType for the whole client
export type SupabaseMockType = {
  from: (table: string) => TableMock<any>;
  rpc: (...args: any[]) => any;
  auth: AuthMock;
  __tables: Record<string, TableMock<any>>;
  seed: <T = any>(table: string, result: { data?: T; error?: any }) => void;
  seedAuth: (result: {
    user?: any;
    error?: any;
    url?: string;
    session?: any;
    data?: { user?: any; session?: any };
  }) => void; // Auth seeding method
  seedMethod: <T = any>(
    table: string,
    method: "select" | "update" | "insert" | "delete",
    result: { data?: T; error?: any }
  ) => void;
};

// 4️⃣ Factory for SupabaseMock
export function createSupabaseMock(): SupabaseMockType {
  const authMock = createAuthMock();

  const supabase: SupabaseMockType = {
    __tables: {},
    auth: authMock,
    rpc: vi.fn(),

    from: (table: string) => {
      if (!supabase.__tables[table]) {
        supabase.__tables[table] = createTableMock();
      }
      return supabase.__tables[table];
    },

    // ✅ Generic seeding for basic scenarios
    seed: (table, result) => {
      const tbl = supabase.from(table);
      const normalizedData = result.data !== undefined ? result.data : null;
      const normalizedError = result.error !== undefined ? result.error : null;
      tbl.__seed(normalizedData, normalizedError);
    },

    // ✅ Auth seeding for getUser(), signIn(), etc.
    seedAuth: (result) => {
      if (result.data !== undefined) {
        authMock.__setMockUser(result.data.user ?? null);
        authMock.__setMockSession(result.data.session ?? null);
      } else {
        if (result.user !== undefined) {
          authMock.__setMockUser(result.user);
        }
        if (result.session !== undefined) {
          authMock.__setMockSession(result.session);
        }
      }

      if (result.error !== undefined) {
        authMock.__setMockError(result.error);
      }
      if (result.url !== undefined) {
        authMock.__setMockUrl(result.url);
      }
    },

    // ✅ Specific method-level seeding (select, update, etc.)
    seedMethod: (
      table: string,
      method: "select" | "update" | "insert" | "delete",
      result: { data?: any; error?: any }
    ) => {
      const tbl = supabase.from(table);
      if (tbl && typeof (tbl as any).__seedMethod === "function") {
        (tbl as any).__seedMethod(
          method,
          result.data ?? null,
          result.error ?? null
        );
      } else {
        console.warn(`⚠️ Table ${table} missing __seedMethod`);
      }
    },
  };

  return supabase;
}
