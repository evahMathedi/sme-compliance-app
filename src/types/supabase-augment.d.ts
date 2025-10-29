// src/types/supabase-augment.d.ts
// import "./supabase.ts";

import type { ChecklistItem } from "@/types/dbTypes";
import type { Supabase } from "./supabase";

// Extend the generated Supabase Database types
declare namespace Supabase {
  interface Database {
    public: {
      Tables: {
        checklists: {
          Row: {
            items: ChecklistItem[]; // force known structure for reads
          };
          Insert: {
            items?: ChecklistItem[] | null; // allow optional on insert
          };
          Update: {
            items?: ChecklistItem[] | null; // allow partial update
          };
        };
      };
    };
  }
}
