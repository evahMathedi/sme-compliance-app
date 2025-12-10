export interface Evidence {
  id: string;
  project_id: string;
  obligation_id: string | null;
  task_id: string | null;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  uploaded_by: string;
  created_at: string;
}
