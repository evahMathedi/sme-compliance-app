// /app/verify-email/page.tsx
"use client";

import { useSearchParams, useRouter } from "next/navigation";

export default function VerifyEmailPage() {
  const search = useSearchParams();
  const router = useRouter();
  const email = search.get("email") ?? "";
  const next = search.get("next") ?? "/dashboard";

  return (
    <main className="max-w-md mx-auto p-6">
      <h1 className="text-xl font-semibold mb-2">Verify your email</h1>
      <p className="text-sm text-gray-700">
        We’ve sent a verification link to <strong>{email}</strong>. Once
        verified, continue below.
      </p>

      <button
        className="mt-6 border p-2 rounded"
        onClick={() => router.replace(next)}
      >
        Continue
      </button>
    </main>
  );
}
