"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function GenerateClausesButton({
  projectId,
}: {
  projectId: string;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleGenerate() {
    setLoading(true);

    try {
      const res = await fetch(`/api/projects/${projectId}/clauses/parse`, {
        method: "POST",
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to parse clauses");
      }

      toast.success("Clauses generated successfully!");

      // Redirect to clauses list
      router.push(`/dashboard/projects/${projectId}/clauses`);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to parse clauses";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleGenerate}
      disabled={loading}
      className={`px-4 py-2 rounded-md text-white transition ${
        loading
          ? "bg-slate-400 cursor-not-allowed"
          : "bg-blue-600 hover:bg-blue-700"
      }`}
    >
      {loading ? "Generating…" : "Generate Clauses"}
    </button>
  );
}
