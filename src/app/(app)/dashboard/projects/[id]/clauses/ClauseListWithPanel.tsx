"use client";

import { useState, useEffect } from "react";
import type { Clause } from "@/types/clause";

export default function ClauseListWithPanel({
  clauses,
}: {
  clauses: Clause[];
}) {
  const [activeClause, setActiveClause] = useState<Clause | null>(null);

  useEffect(() => {
    if (clauses.length && !activeClause) {
      setActiveClause(clauses[0]);
    }
  }, [clauses, activeClause]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-6">
      {/* --------------------------------------------------
          Clause List (Scrollable)
         -------------------------------------------------- */}
      <div className="max-h-[70vh] overflow-y-auto rounded-lg border divide-y">
        {clauses.map((clause) => {
          const isActive = activeClause?.id === clause.id;

          return (
            <button
              key={clause.id}
              onClick={() => setActiveClause(clause)}
              className={`w-full text-left p-4 transition ${
                isActive ? "bg-slate-100" : "hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="font-medium">
                  {clause.title || clause.clause_key}
                </div>
                <div className="text-xs text-muted-foreground">
                  #{clause.order_index}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* --------------------------------------------------
          Read-Only Detail Panel
         -------------------------------------------------- */}
      <div className="rounded-lg border p-4 h-[70vh] overflow-y-auto bg-white">
        {!activeClause ? (
          <div className="text-sm text-muted-foreground">
            Select a clause to view its full text.
          </div>
        ) : (
          <div className="space-y-4">
            {/* -------------------------------
      Title & Confidence (New)
     -------------------------------- */}
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                {activeClause.title || activeClause.clause_key}
              </h2>

              {/* V1 Clause Confidence Indicator */}
              {activeClause.intent && (
                <div className="flex items-center gap-2 mt-1 text-sm text-green-700 bg-green-50 p-2 rounded-md">
                  <span className="font-medium">✅ Purpose Explained</span>
                  <span className="text-xs text-green-600">
                    (Operational context is clear)
                  </span>
                </div>
              )}
            </div>

            {/* -------------------------------
      Intent (Plain Language)
     -------------------------------- */}
            <div className="border-l-4 border-blue-400 pl-3 py-1">
              <p className="text-sm italic text-slate-700">
                {activeClause.intent || "No plain-language intent provided."}
              </p>
            </div>

            {/* -------------------------------
      Legal Body (The Law)
     -------------------------------- */}
            <div className="pt-4 border-t">
              <h3 className="text-sm font-semibold mb-2">Full Legal Text</h3>
              <div className="text-sm whitespace-pre-wrap leading-relaxed bg-slate-50 p-3 rounded">
                {activeClause.body}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
