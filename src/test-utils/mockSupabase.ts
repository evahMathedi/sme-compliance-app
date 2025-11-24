// src/test-utils/mockSupabase.ts
import { vi } from "vitest";
import { MockError } from "./types";
import type { AuthUser } from "@/lib/auth/auth.types";
import type { Mock } from "vitest";

/* ---------------------------------- */
/* 1) TableMock types & factory        */
/* ---------------------------------- */

type MethodResult<T> = { data: T | null; error: MockError };

const defaultMockUser: AuthUser = {
  id: "test-user",
  email: "test@example.com",
  name: "Test User",
  email_verified: true,
  role: "user",
  avatar_url: null,
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
};

const defaultMockSession: AuthSession = {
  access_token: "test-access-token",
  refresh_token: "test-refresh-token",
  expires_in: 3600,
};

function getMockSession(
  session?: Partial<AuthSession> | null
): AuthSession | null {
  if (session === null) return null;
  return {
    ...defaultMockSession,
    ...session,
  };
}

function getMockUser(user?: Partial<AuthUser> | null): AuthUser | null {
  if (user === null) return null;
  return {
    ...defaultMockUser,
    ...user,
  };
}

type SelectChain<T> = {
  eq: (...args: unknown[]) => SelectChain<T>;
  order: (...args: unknown[]) => SelectChain<T>;
  range: (...args: unknown[]) => SelectChain<T>;
  single: () => Promise<MethodResult<T>>;
  then: (
    resolve: (value: MethodResult<T>) => unknown
  ) => Promise<unknown>;
};

export type TableMock<T = unknown> = {
  select: (...args: unknown[]) => SelectChain<T>;
  delete: (...args: unknown[]) => TableMock<T>;
  insert: (...args: unknown[]) => TableMock<T>;
  update: (...args: unknown[]) => TableMock<T>;
  eq: (...args: unknown[]) => TableMock<T>;
  order: (...args: unknown[]) => TableMock<T>;
  range: (...args: unknown[]) => TableMock<T>;
  single: () => Promise<{ data: T | null; error: MockError }>;
  __seed: (data: T | null, error?: MockError) => void; // internal seed
  __seedMethod: (
    method: "select" | "update" | "insert" | "delete",
    data: T | null,
    error?: MockError
  ) => void; // per-method seeding
};

export function createTableMock<T = unknown>(): TableMock<T> {
  let defaultResult: { data: T | null; error: MockError } = {
    data: null,
    error: null,
  };
  const methodResults: Record<string, MethodResult<T>> = {};
  let lastMethod: string | null = null;
  let primaryOperation: "select" | "update" | "insert" | "delete" | null = null;

  const tbl: Partial<TableMock<T>> = {};

  const makeChainable = (): SelectChain<T> => {
    const chain: SelectChain<T> = {
      eq: vi.fn((..._args: unknown[]) => chain),
      order: vi.fn((..._args: unknown[]) => chain),
      range: vi.fn((..._args: unknown[]) => chain),
      single: vi.fn(async () => {
        const method = primaryOperation || lastMethod || "select";
        const result = methodResults[method] || defaultResult;
        primaryOperation = null;
        lastMethod = null;
        return result;
      }),
      then: (
        resolve: (value: { data: T | null; error: MockError }) => unknown
      ) =>
        Promise.resolve(
          resolve(methodResults["select"] || defaultResult)
        ),
    };
    return chain;
  };

  const chain = makeChainable();

  tbl.select = vi.fn(() => {
    lastMethod = "select";
    return chain;
  });

  tbl.insert = vi.fn(() => {
    lastMethod = "insert";
    primaryOperation = "insert";
    return tbl as TableMock<T>;
  });

  tbl.update = vi.fn(() => {
    lastMethod = "update";
    primaryOperation = "update";
    return tbl as TableMock<T>;
  });

  tbl.delete = vi.fn(() => {
    lastMethod = "delete";
    primaryOperation = "delete";
    return tbl as TableMock<T>;
  });

  tbl.eq = vi.fn(() => tbl as TableMock<T>);
  tbl.order = vi.fn(() => tbl as TableMock<T>);
  tbl.range = vi.fn(() => tbl as TableMock<T>);

  tbl.single = vi.fn(async () => {
    const method = primaryOperation || lastMethod || "select";
    const result = methodResults[method] || defaultResult;
    primaryOperation = null;
    lastMethod = null;
    return result;
  });

  tbl.__seed = (data: T | null, error?: MockError) => {
    defaultResult = { data, error: error ?? null };
    methodResults["select"] = { data, error: error ?? null };
  };

  tbl.__seedMethod = (
    method: "select" | "update" | "insert" | "delete",
    data: T | null,
    error?: MockError
  ) => {
    methodResults[method] = { data, error: error ?? null };
  };

  return tbl as TableMock<T>;
}

/* ---------------------------------- */
/* 2) Auth types & factory             */
/* ---------------------------------- */

type AuthSession = {
  access_token?: string;
  refresh_token?: string;
  // allow extra props to future-proof
  [k: string]: unknown;
} | null;

export type MaybeAuthUser = AuthUser | null;

type ThrowTargets =
  | "signInWithPassword"
  | "signUp"
  | "getUser"
  | "exchangeCodeForSession"
  | "signOut"
  | "signInWithOAuth"
  | "refreshSession"
  | "resend";

type ThrowMap = Partial<Record<ThrowTargets, boolean>>;

export type AuthMock = {
  signInWithPassword: (params: { email: string; password: string }) => Promise<{
    data: { user: AuthUser; session: AuthSession } | null;
    error: MockError;
  }>;
  signUp: (params: {
    email: string;
    password: string;
  }) => Promise<{ data: { user: AuthUser } | null; error: MockError }>;
  signOut: () => Promise<{ error: MockError }>;
  getUser: () => Promise<{ data: { user: AuthUser } | null; error: MockError }>;
  signInWithOAuth: (
    params: Record<string, unknown>
  ) => Promise<{ data: { url: string } | null; error: MockError }>;
  exchangeCodeForSession: (code: string) => Promise<{
    data: { user: AuthUser; session: AuthSession } | null;
    error: MockError;
  }>;
  refreshSession: (params: { refresh_token: string }) => Promise<{
    data: { session: AuthSession; user: AuthUser } | null;
    error: MockError;
  }>;
  resend: (params: {
    type: string;
    email: string;
    options?: Record<string, unknown>;
  }) => Promise<{ data: unknown; error: MockError }>;

  // helpers
  __setMockUser: (user: AuthUser | null) => void;
  __setMockError: (error: MockError) => void;
  __setMockUrl: (url: string | null) => void;
  __setMockSession: (session: AuthSession) => void;
  __setThrow: (target: ThrowTargets, shouldThrow: boolean) => void;
  __setThrowOnSignInWithPassword: (shouldThrow: boolean) => void; // backward-compat
  __reset: () => void;
};

export function createAuthMock(): AuthMock {
  let mockUser: AuthUser | null = null;
  let mockError: MockError = null;
  let mockUrl: string | null = null;
  let mockSession: AuthSession = null;
  const throwOn: ThrowMap = {
    signInWithPassword: false,
    signUp: false,
    getUser: false,
    exchangeCodeForSession: false,
    signOut: false,
    signInWithOAuth: false,
    refreshSession: false,
    resend: false,
  };

  const authMock: AuthMock = {
    // Always return real Supabase shape; throw only when configured
    signInWithPassword: vi.fn().mockImplementation(async () => {
      if (throwOn.signInWithPassword) {
        throw new Error("Thrown by mock: signInWithPassword");
      }
      return {
        data: { user: mockUser, session: mockSession },
        error: mockError,
      };
    }),

    // Per your choice (Option A): signUp returns user only (no session)
    signUp: vi.fn().mockImplementation(async () => {
      if (throwOn.signUp) {
        throw new Error("Thrown by mock: signUp");
      }
      return {
        data: mockUser ? { user: mockUser } : null,
        error: mockError,
      };
    }),

    getUser: vi.fn().mockImplementation(async () => {
      if (throwOn.getUser) {
        throw new Error("Thrown by mock: getUser");
      }
      return {
        data: { user: mockUser },
        error: mockError,
      };
    }),

    exchangeCodeForSession: vi.fn().mockImplementation(async () => {
      if (throwOn.exchangeCodeForSession) {
        throw new Error("Thrown by mock: exchangeCodeForSession");
      }
      return {
        data: mockUser ? { user: mockUser, session: mockSession } : null,
        error: mockError,
      };
    }),

    signInWithOAuth: vi.fn().mockImplementation(async () => {
      if (throwOn.signInWithOAuth) {
        throw new Error("Thrown by mock: signInWithOAuth");
      }
      return {
        data: mockUrl ? { url: mockUrl } : null,
        error: mockError,
      };
    }),

    signOut: vi.fn().mockImplementation(async () => {
      if (throwOn.signOut) {
        throw new Error("Thrown by mock: signOut");
      }
      return { error: null };
    }),

    refreshSession: vi.fn().mockImplementation(async () => {
      if (throwOn.refreshSession) {
        throw new Error("Thrown by mock: refreshSession");
      }
      return {
        data:
          mockUser && mockSession
            ? { user: mockUser, session: mockSession }
            : null,
        error: mockError,
      };
    }),
    resend: vi.fn().mockImplementation(async (params) => {
      void params;
      if (throwOn.resend) {
        throw new Error("Thrown by mock: resend");
      }

      // Now, decide behavior based on mockError
      if (mockError) {
        return { data: null, error: mockError };
      }

      // In real Supabase, success just returns an empty object.
      return { data: {}, error: null };
    }),

    // Helpers
    __setMockUser: (user: AuthUser | null) => {
      mockUser = user ?? null;
    },
    __setMockError: (error: MockError) => {
      mockError = error ?? null;
    },
    __setMockUrl: (url: string | null) => {
      mockUrl = url ?? null;
    },
    __setMockSession: (session: AuthSession) => {
      mockSession = session ?? null;
    },
    __setThrow: (target: ThrowTargets, shouldThrow: boolean) => {
      throwOn[target] = !!shouldThrow;
    },
    __setThrowOnSignInWithPassword: (shouldThrow: boolean) => {
      throwOn.signInWithPassword = !!shouldThrow;
    },
    __reset: () => {
      mockUser = null;
      mockError = null;
      mockUrl = null;
      mockSession = null;
      (Object.keys(throwOn) as ThrowTargets[]).forEach(
        (k) => (throwOn[k] = false)
      );
    },
  };

  return authMock;
}

/* ---------------------------------- */
/* 3) Supabase client mock & seeding   */
/* ---------------------------------- */

type SeedAuthLegacy = {
  user?: AuthUser;
  error?: MockError;
  url?: string | null;
  session?: AuthSession;
  data?: { user?: AuthUser; session?: AuthSession };
};

type SeedAuthScenarios = {
  // unified defaults (applied to all methods unless overridden)
  success?: { user?: AuthUser; session?: AuthSession };
  invalidCredentials?: boolean; // → error.message = "Invalid login credentials"
  emailNotConfirmed?: boolean; // → error.message = "Email not confirmed"
  supabaseDown?: boolean; // → generic error (500)
  malformedSession?: boolean; // → user ok, session missing access_token
  throwError?: boolean | Partial<Record<ThrowTargets, boolean>>;
  unauthenticated?: boolean; // → user null, session null, no error

  // per-method overrides (optional)
  signUpError?: MockError; // e.g., { message: "User already registered" }
  oauthUrl?: string; // for signInWithOAuth
  exchangeSuccess?: { user?: AuthUser; session?: AuthSession };
  exchangeError?: MockError;
  getUserReturnsNull?: boolean; // force getUser to return null even if success
  resendError?: MockError;
};

export type SupabaseMockType = {
  from: <T = unknown>(table: string) => TableMock<T>;
  rpc: Mock<
    (
      fnName: string,
      args?: Record<string, unknown>
    ) => Promise<{ data: unknown; error: { message?: string } | null }>
  >;
  auth: AuthMock;
  __tables: Record<string, TableMock<unknown>>;
  seed: <T = unknown>(
    table: string,
    result: { data?: T; error?: MockError }
  ) => void;
  seedAuth: (result: SeedAuthLegacy & SeedAuthScenarios) => void;
  seedMethod: <T = unknown>(
    table: string,
    method: "select" | "update" | "insert" | "delete",
    result: { data?: T; error?: MockError }
  ) => void;
};

export function createSupabaseMock(): SupabaseMockType {
  const authMock = createAuthMock();

  const supabase: SupabaseMockType = {
    __tables: {},
    auth: authMock,
    rpc: vi.fn<
      (
        fnName: string,
        args?: Record<string, unknown>
      ) => Promise<{ data: unknown; error: { message?: string } | null }>
    >(),

    from: <T = unknown>(table: string): TableMock<T> => {
      if (!supabase.__tables[table]) {
        supabase.__tables[table] = createTableMock();
      }
      return supabase.__tables[table] as TableMock<T>;
    },

    // generic table seeding
    seed: (table, result) => {
      const tbl = supabase.from(table);
      const normalizedData = result.data !== undefined ? result.data : null;
      const normalizedError = result.error !== undefined ? result.error : null;
      tbl.__seed(normalizedData, normalizedError);
    },

    // scenario-driven + backward-compatible auth seeding
    seedAuth: (result) => {
      // reset throws first
      (
        [
          "signInWithPassword",
          "signUp",
          "getUser",
          "exchangeCodeForSession",
          "signOut",
          "signInWithOAuth",
        ] as ThrowTargets[]
      ).forEach((t) => authMock.__setThrow(t, false));

      // apply throw configuration
      if (typeof result.throwError === "boolean") {
        if (result.throwError) {
          (
            [
              "signInWithPassword",
              "signUp",
              "getUser",
              "exchangeCodeForSession",
              "signOut",
              "signInWithOAuth",
            ] as ThrowTargets[]
          ).forEach((t) => authMock.__setThrow(t, true));
        }
      } else if (result.throwError && typeof result.throwError === "object") {
        const throwMap = result.throwError as Partial<
          Record<ThrowTargets, boolean>
        >;
        (Object.keys(throwMap) as ThrowTargets[]).forEach((k) =>
          authMock.__setThrow(k, !!throwMap[k])
        );
      }

      // unified defaults baseline
      const applyUnified = (
        user: AuthUser | null = null,
        session: AuthSession | null,
        error: MockError
      ) => {
        authMock.__setMockUser(user);
        authMock.__setMockSession(session);
        authMock.__setMockError(error ?? null);
      };

      // high-level scenarios (precedence order)
      if (result.invalidCredentials) {
        applyUnified(null, null, { message: "Invalid login credentials" });
      } else if (result.emailNotConfirmed) {
        applyUnified(null, null, { message: "Email not confirmed" });
      } else if (result.supabaseDown) {
        applyUnified(null, null, { message: "Unexpected error occurred" });
      } else if (result.malformedSession) {
        applyUnified(
          result.success?.user ?? result.user ?? defaultMockUser,
          defaultMockSession,
          null
        );
      } else if (result.unauthenticated) {
        applyUnified(null, null, null);
      } else if (result.success) {
        applyUnified(
          getMockUser(result.success?.user ?? result.user),
          getMockSession(),
          null
        );
      }

      // backward-compatible legacy overrides
      if (result.data !== undefined) {
        if (result.data.user !== undefined)
          authMock.__setMockUser(result.data.user ?? null);
        if (result.data.session !== undefined)
          authMock.__setMockSession(result.data.session ?? null);
      } else {
        if (result.user !== undefined)
          authMock.__setMockUser(result.user ?? null);
        if (result.session !== undefined)
          authMock.__setMockSession(result.session ?? null);
      }
      if (result.error !== undefined)
        authMock.__setMockError(result.error ?? null);

      // per-method extras
      if (result.oauthUrl !== undefined) {
        authMock.__setMockUrl(result.oauthUrl ?? null);
      }

      // exchangeCodeForSession overrides
      if (result.exchangeSuccess) {
        authMock.__setMockUser(result.exchangeSuccess.user ?? defaultMockUser);
        authMock.__setMockSession(
          result.exchangeSuccess.session ?? {
            access_token: "fake-exchange-token",
            refresh_token: "fake-exchange-refresh",
          }
        );
        authMock.__setMockError(null);
      } else if (result.exchangeError !== undefined) {
        // keep user/session as-is, set error
        authMock.__setMockError(result.exchangeError ?? null);
      }

      // signUp specific error (overrides unified error if provided)
      if (result.signUpError !== undefined) {
        authMock.__setMockError(result.signUpError ?? null);
      }

      // getUser specific null (overrides unified user if requested)
      if (result.getUserReturnsNull === true) {
        authMock.__setMockUser(defaultMockUser);
      }

      if (result.resendError) {
        authMock.__setMockError(result.resendError);
      }

      if (
        result.throwError &&
        typeof result.throwError === "object" &&
        result.throwError.resend
      ) {
        authMock.__setThrow("resend", true);
      }
    },

    // per-method table seeding
    seedMethod: <T = unknown>(
      table: string,
      method: "select" | "update" | "insert" | "delete",
      result: { data?: T; error?: MockError }
    ): void => {
      const tbl = supabase.from<T>(table);

      // Type guard to check if this table has a __seedMethod
      const maybeSeedable = tbl as Partial<TableMock<T>> & {
        __seedMethod?: (
          method: string,
          data: T | null,
          error?: MockError
        ) => void;
      };

      if (typeof maybeSeedable.__seedMethod === "function") {
        maybeSeedable.__seedMethod(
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
