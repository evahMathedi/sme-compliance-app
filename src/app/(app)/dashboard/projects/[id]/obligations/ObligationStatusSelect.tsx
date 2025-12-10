"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { ObligationStatus } from "@/types/obligation";

interface Props {
  obligationId: string;
  currentStatus: ObligationStatus;
  hasEvidence: boolean; // ⚡️ The key prop for enforcement
}

export default function ObligationStatusSelect({
  obligationId,
  currentStatus,
  hasEvidence,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as ObligationStatus;

    // 🛑 B-Δ-4.2 RULE: Block "Satisfied" if no evidence
    if (newStatus === "satisfied" && !hasEvidence) {
      toast.error("Evidence Required", {
        description:
          "You cannot mark this as satisfied without attaching proof.",
      });
      e.target.value = currentStatus; // Revert selection
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/obligations/${obligationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error("Update failed");

      toast.success("Status updated");
      router.refresh();
    } catch {
      toast.error("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  // Color mapping for UX
  const bgColors: Record<string, string> = {
    needs_action: "bg-slate-100 text-slate-700",
    in_progress: "bg-blue-50 text-blue-700",
    evidence_missing: "bg-amber-50 text-amber-700",
    needs_review: "bg-purple-50 text-purple-700",
    satisfied: "bg-green-50 text-green-700",
    not_applicable: "bg-gray-100 text-gray-500",
  };

  return (
    <div className="relative">
      <select
        value={currentStatus}
        onChange={handleChange}
        disabled={loading}
        className={`
          appearance-none cursor-pointer border-0 py-1 pl-3 pr-8 rounded-full text-xs font-medium focus:ring-2 focus:ring-offset-1 focus:ring-blue-500
          ${bgColors[currentStatus] || "bg-slate-100"}
          ${loading ? "opacity-50" : ""}
        `}
      >
        <option value="needs_action">Needs Action</option>
        <option value="in_progress">In Progress</option>
        <option value="evidence_missing">Evidence Missing</option>
        <option value="needs_review">Needs Review</option>
        <option value="satisfied">Satisfied</option>
        <option value="not_applicable">Not Applicable</option>
      </select>

      {/* Tiny arrow icon overlay */}
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-current opacity-60">
        <svg className="h-3 w-3 fill-current" viewBox="0 0 20 20">
          <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
        </svg>
      </div>
    </div>
  );
}
