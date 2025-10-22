import type { Checklist } from "@/types/dbTypes";

// Response for GET /api/checklists
export type GetChecklistsResponse =
  | {
      success: true;
      data: Checklist[];
    }
  | {
      success: false;
      error: string;
    };

// Response for POST /api/checklists
export type PostChecklistResponse =
  | {
      success: true;
      data: Checklist;
    }
  | {
      success: false;
      error: string;
    };
