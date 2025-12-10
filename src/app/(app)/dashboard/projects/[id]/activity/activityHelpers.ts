import { formatEnumLabel } from "@/utils/formatters";
import type { ActivityDetails } from "@/types/activity";

// Fields to ignore in the diff (technical or noisy fields)
const IGNORED_FIELDS = [
  "id",
  "project_id",
  "created_by",
  "owner_id",
  "created_at",
  "updated_at",
  "regulation_key", // We use regulation_id now
];

// Human-readable labels for database columns
const FIELD_LABELS: Record<string, string> = {
  name: "Project Name",
  description: "Description",
  status: "Status",
  regulation_id: "Regulation",
  archived: "Archived Status",
  completed_at: "Completion Date",
  started_at: "Start Date",
};

export function getActivityDiff(details: ActivityDetails | null | undefined) {
  if (!details || !details.old || !details.new) return [];

  const changes: string[] = [];
  const oldData = details.old;
  const newData = details.new;

  Object.keys(newData).forEach((key) => {
    if (IGNORED_FIELDS.includes(key)) return;

    const oldValue = oldData[key];
    const newValue = newData[key];

    // If values are different (loose equality to catch null vs undefined vs "")
    if (oldValue != newValue) {
      const label = FIELD_LABELS[key] || key;

      // Handle special formatting
      let from = oldValue;
      let to = newValue;

      if (key === "status") {
        from = formatEnumLabel(oldValue as string);
        to = formatEnumLabel(newValue as string);
      } else if (key === "archived") {
        to = newValue ? "Archived" : "Unarchived";
        changes.push(`${label} changed to ${to}`);
        return; // Early return for boolean flag style
      }

      // Handle empty/null values nicely
      const fromText = from ? `"${from}"` : "empty";
      const toText = to ? `"${to}"` : "empty";

      changes.push(`${label} changed from ${fromText} to ${toText}`);
    }
  });

  return changes;
}
