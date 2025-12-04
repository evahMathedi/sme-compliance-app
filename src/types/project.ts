export type ProjectStatus = "not_started" | "in_progress" | "complete";

export type RegulationKey = "GDPR" | "ISO_27001" | "SOC2" | "HIPAA" | "PCI_DSS";

export interface Project {
  id: string;
  name: string;
  status: ProjectStatus;
  regulation_id: string;
  regulation_key: RegulationKey | null;
  archived: boolean;
  description?: string | null;
  created_by: string;
  owner_email?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  started_at?: string | null;
  completed_at?: string | null;
}

export interface ProjectListProps {
  projects: Project[];
  loading?: boolean;
}

export interface ProjectFiltersProps {
  loading: boolean;
  onChange: (filters: {
    search?: string;
    status?: string;
    regulation?: string;
  }) => void;

  /** New → allows parent to control initial values */
  initial?: {
    search: string;
    status: string;
    regulation: string;
  };
}

export interface CreateProjectPayload {
  name: string;
  status?: ProjectStatus;
  regulation_id: string;
  description?: string | null;
}

export interface UpdateProjectPayload {
  name?: string;
  status?: ProjectStatus;
  regulation_key: RegulationKey;
  description?: string | null;
}
