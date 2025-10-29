import type { Supabase } from "./supabase";

// Aliases for the `checklists` table
export type Checklist = Supabase.Database["public"]["Tables"]["checklists"]["Row"];
export type NewChecklist = Supabase.Database["public"]["Tables"]["checklists"]["Insert"];
export type UpdateChecklist =
  Supabase.Database["public"]["Tables"]["checklists"]["Update"];
export type ChecklistItem = {
  task: string;
  done: boolean;
};
export type ChecklistWithItems = Omit<Checklist, "items"> & {
  items: ChecklistItem[];
};
export type DeleteChecklistButtonProps = {
  id: string;
  onOptimisticDelete: (id: string) => void;
  onRollback: () => void;
};

export interface GeneratedChecklist {
  summary: string;
  items: ChecklistItem[];
}

// 🔒 (Optional) If you later add a users table, you can extend here:
// export type User = Database["public"]["Tables"]["users"]["Row"];
