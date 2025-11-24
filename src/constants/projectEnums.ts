// src/constants/projectEnums.ts
import type { ProjectStatus, RegulationKey } from "@/types/project";

export const VALID_STATUSES: ProjectStatus[] = [
  "not_started",
  "in_progress",
  "complete",
];

export const VALID_REGULATIONS: RegulationKey[] = [
  "GDPR",
  "ISO_27001",
  "SOC2",
  "HIPAA",
  "PCI_DSS",
];
//Handy runtime types (no extra deps)
export type ValidStatus = (typeof VALID_STATUSES)[number];
