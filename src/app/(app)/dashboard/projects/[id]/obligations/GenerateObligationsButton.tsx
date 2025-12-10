"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function GenerateObligationsButton({
  projectId,
}: {
  projectId: string;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleGenerate() {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/projects/${projectId}/obligations/generate`,
        {
          method: "POST",
        }
      );

      if (!res.ok) throw new Error("Generation failed");

      toast.success("Obligations generated successfully");
      router.refresh(); // Reloads the server component to show the new list
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate obligations");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="text-center py-12 border-2 border-dashed rounded-lg bg-slate-50/50">
      <h3 className="text-lg font-medium text-slate-900">No Obligations Yet</h3>
      <p className="text-sm text-slate-500 mt-1 mb-6 max-w-md mx-auto">
        Translate your regulation clauses into actionable obligations to start
        your compliance checklist.
      </p>

      <button
        onClick={handleGenerate}
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors font-medium shadow-sm"
      >
        {loading ? "Generating..." : "Generate Obligations"}
      </button>
    </div>
  );
}
