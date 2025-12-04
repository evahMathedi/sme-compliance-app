export interface Regulation {
  id: string;
  key: string;
  name: string;
  version?: string | null;
  jurisdiction?: string | null;
  source_url?: string | null;
  created_at?: string;
}
