// src/utils/validation/checklists.ts
import type { ChecklistItem, NewChecklist } from "@/types/dbTypes";

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates a checklist input payload.
 * Ensures required fields exist and are correctly formatted.
 */
export function validateChecklistInput(
  body: Partial<NewChecklist>
): ValidationResult {
  if (!body.title || body.title.trim() === "") {
    return { valid: false, error: "Title is required" };
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return { valid: false, error: "Checklist items are required" };
  }

  const items = (
    Array.isArray(body.items) ? body.items : []
  ) as ChecklistItem[];
  const invalidItems = items.filter(
    (item) =>
      !item || // catch null entries too
      typeof item.task !== "string" ||
      item.task.trim() === "" ||
      typeof item.done !== "boolean"
  );

  if (invalidItems.length > 0) {
    return {
      valid: false,
      error: "Each item must have a valid 'task' string and 'done' boolean",
    };
  }

  return { valid: true };
}
