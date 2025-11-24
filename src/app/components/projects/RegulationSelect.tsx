"use client";
import { VALID_REGULATIONS } from "@/constants/projectEnums";
import type { RegulationKey } from "@/types/project";

export function RegulationSelect({
  value,
  onChange,
  allowEmpty = true,
  disabled,
  className,
}: {
  value: RegulationKey | null;
  onChange: (v: RegulationKey | null) => void;
  allowEmpty?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <select
      value={value ?? ""}
      onChange={(e) =>
        onChange(e.target.value ? (e.target.value as RegulationKey) : null)
      }
      disabled={disabled}
      className={className ?? "border rounded-md px-3 py-2 w-full"}
    >
      {allowEmpty && <option value="">Select regulation</option>}
      {VALID_REGULATIONS.map((r) => (
        <option key={r} value={r}>
          {r.replace(/_/g, " ")}
        </option>
      ))}
    </select>
  );
}
