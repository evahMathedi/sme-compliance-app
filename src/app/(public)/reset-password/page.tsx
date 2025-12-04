import { Suspense } from "react";
import ResetPasswordClient from "./ResetPasswordClient";

export const dynamic = "force-dynamic";

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-slate-50">
          <p className="text-sm text-slate-500">Preparing reset form…</p>
        </div>
      }
    >
      <ResetPasswordClient />
    </Suspense>
  );
}
