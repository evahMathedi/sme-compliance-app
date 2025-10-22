import { createSupabaseMock } from "@/test-utils/mockSupabase";

// Declare the variable
let supabaseMock: ReturnType<typeof createSupabaseMock>;

// Mock Supabase client to return our instance
vi.mock("@/utils/supabase/server", () => ({
  createClient: vi.fn(() => supabaseMock),
}));

// Init a new mock BEFORE each test
beforeEach(() => {
  supabaseMock = createSupabaseMock();
});

// ----- Seed helper -----

type SeedError = string | Error | { message: string } | null;

interface SeedChecklistOptions {
  id?: string;
  userId?: string;
  items?: { text: string; done: boolean }[];
  error?: SeedError;
}

export function seedChecklist({
  id = "123",
  userId = "user1",
  items = [],
  error = null,
}: SeedChecklistOptions = {}) {
  supabaseMock.seed("checklists", {
    data: error ? null : { id, user_id: userId, items },
    error,
  });
}
