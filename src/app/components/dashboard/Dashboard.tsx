// app/dashboard/page.tsx
"use client";

import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <div className="max-w-3xl mx-auto py-16">
      <h1 className="text-3xl font-semibold text-slate-800 mb-6">Dashboard</h1>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
        <p className="text-slate-600">✅ You’re successfully authenticated.</p>

        {user ? (
          <div className="space-y-1 text-sm">
            <p>
              <span className="font-medium text-slate-700">User ID:</span>{" "}
              {user.id}
            </p>
            <p>
              <span className="font-medium text-slate-700">Email:</span>{" "}
              {user.email}
            </p>
            <p>
              <span className="font-medium text-slate-700">Role:</span>{" "}
              {user.role}
            </p>
          </div>
        ) : (
          <p className="text-slate-500">No user info found (unexpected).</p>
        )}

        <button
          onClick={async () => {
            try {
              await logout();
            } finally {
              router.replace("/login");
            }
          }}
          className="mt-4 inline-flex items-center px-4 py-2 bg-slate-800 text-white text-sm font-medium rounded-md hover:bg-slate-700 transition"
        >
          Log Out
        </button>
      </div>
    </div>
  );
}
