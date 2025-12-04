"use client";

import ResetPasswordForm from "@/app/components/auth/ResetPasswordForm";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import { useAuth } from "@/providers/AuthProvider";

export default function ResetPasswordClient() {
  const { isLoading } = useAuth(); // ✅ Now SAFE: client-only

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <LoadingSpinner label="Preparing reset form..." />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-sm bg-white p-6 rounded-xl shadow-sm">
        <h1 className="text-xl font-semibold mb-4 text-center">
          Reset your password
        </h1>
        <ResetPasswordForm />
      </div>
    </div>
  );
}
