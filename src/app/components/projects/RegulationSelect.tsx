"use client";

import type { Regulation } from "@/types/regulation";
import { useRegulations } from "@/providers/RegulationProvider";
import SkeletonSelect from "@/app/components/ui/SkeletonSelect";

export function RegulationSelect({
  value,
  onChange,
  regulations,
  allowEmpty = true,
  disabled,
  className,
}: {
  value: string | null;
  onChange: (v: string | null) => void;
  regulations?: Regulation[]; // ✅ optional now (provider is source of truth)
  allowEmpty?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const { regulations: providerRegulations, loading: regulationsLoading } =
    useRegulations();

  const finalRegulations = regulations ?? providerRegulations;

  /* -------------------------------
   * Loading Skeleton
   * ------------------------------- */
  if (regulationsLoading) {
    return <SkeletonSelect className={className} />;
  }

  return (
    <select
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value || null)}
      disabled={disabled}
      className={className ?? "border rounded-md px-3 py-2 w-full"}
    >
      {allowEmpty && <option value="">Select regulation</option>}

      {finalRegulations.map((r) => (
        <option key={r.id} value={r.id}>
          {r.name}
        </option>
      ))}
    </select>
  );
}
