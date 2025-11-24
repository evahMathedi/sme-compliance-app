"use client";
import { VALID_STATUSES } from "@/constants/projectEnums";
import type { ProjectStatus } from "@/types/project";

export function StatusSelect({
  value,
  onChange,
  disabled,
  className,
}: {
  value: ProjectStatus;
  onChange: (v: ProjectStatus) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as ProjectStatus)}
      disabled={disabled}
      className={className ?? "border rounded-md px-3 py-2 w-full"}
    >
      <option disabled value={value}>
        {value.replace(/_/g, " ")}
      </option>
      {VALID_STATUSES.map((s) => (
        <option key={s} value={s}>
          {s.replace(/_/g, " ")}
        </option>
      ))}
    </select>
  );
}
