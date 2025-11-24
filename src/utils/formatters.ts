// src/utils/formatters.ts

export function formatEnumLabel(value?: string | null): string {
  if (!value) return "Unknown";

  return value
    .toLowerCase()
    .split("_")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

export function formatDate(date?: string | null): string {
  if (!date) return "—";

  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatRegulation(value?: string | null): string {
  if (!value) return "Not specified";
  return formatEnumLabel(value);
}
