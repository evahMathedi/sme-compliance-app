// src/test-utils/seedHelpers.ts
import { supabaseMock } from "@/test-utils/mockSupabase";

interface SeedChecklistOptions {
  id?: string;
  userId?: string;
  items?: { text: string; done: boolean }[];
  error?: any;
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
