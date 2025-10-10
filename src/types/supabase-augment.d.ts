// src/types/supabase-augment.d.ts
/// <reference path="./supabase.ts" />
import type { ChecklistItem } from "@/types/db";

// Extend the generated Supabase Database types
declare module "@/types/supabase" {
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
