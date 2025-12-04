// src/utils/formatters.ts
import type { Regulation } from "@/types/regulation";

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

export function formatRegulation(
  regulationId: string | null | undefined,
  regulations?: Regulation[]
): string {
  if (!regulationId) return "No regulation";

  if (!regulations || regulations.length === 0) {
    return "Regulation";
  }

  const match = regulations.find((r) => r.id === regulationId);

  if (!match) return "Unknown regulation";

  return match.name;
}
