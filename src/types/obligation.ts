import type { Database } from "./database.types";
import type { Evidence } from "./evidence";
import type { Profile } from "./profile";

export type ObligationStatus = Database["public"]["Enums"]["obligation_status"];
export type ObligationPriority =
  Database["public"]["Enums"]["obligation_priority"];
export type TaskStatus = Database["public"]["Enums"]["task_status"];

export interface Task {
  id: string;
  obligation_id: string;
  project_id: string;
  title: string;
  status: TaskStatus;
  due_date: string | null;
  assignee_id: string;
  evidence?: Evidence[];
  assignee?: Profile;
}

export interface Obligation {
  id: string;
  project_id: string;
  clause_id: string;
  owner_id: string;
  title: string;
  description: string | null;
  expected_outcome: string | null;
  responsible_role: string | null;
  status: ObligationStatus;
  priority: ObligationPriority;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  clause?: {
    clause_key: string;
    order_index: number;
  };
  tasks?: Task[];
  evidence?: Evidence[];
  owner?: Profile;
}
