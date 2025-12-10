import type { Profile } from "./profile";

export interface ActivityDetails {
  old?: Record<string, unknown>;
  new?: Record<string, unknown>;
  [key: string]: unknown; // Allow other potential fields in the details object
}

export interface ActivityLog {
  id: string;
  event_type: string; // 'created' | 'updated' | 'archived' etc.
  message: string;
  details: ActivityDetails | null;
  created_at: string;
  user?: Profile;
}
