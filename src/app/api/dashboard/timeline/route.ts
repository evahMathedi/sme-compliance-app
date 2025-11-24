// src/app/api/dashboard/timeline/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function GET(_request: NextRequest) {
  try {
    // TODO: Replace this with real DB-driven events (tasks, audits, renewals, etc.)
    const events = [
      {
        date: "2025-11-20",
        label: "POPIA data mapping review",
        type: "audit",
      },
      {
        date: "2025-11-25",
        label: "Third-party vendor risk check",
        type: "risk",
      },
      {
        date: "2025-12-02",
        label: "Security policy annual review",
        type: "policy",
      },
      {
        date: "2025-12-10",
        label: "GDPR DPIA follow-up",
        type: "task",
      },
    ];

    return NextResponse.json({ events }, { status: 200 });
  } catch (err) {
    console.error("GET /api/dashboard/timeline unexpected error:", err);
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 }
    );
  }
}
