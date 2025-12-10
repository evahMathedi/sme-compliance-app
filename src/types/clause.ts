export type Clause = {
  id: string;
  project_id: string;
  regulation_id: string;
  clause_key: string;
  title: string | null;
  body: string;
  intent: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
};
