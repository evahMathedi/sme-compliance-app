import { Suspense } from "react";
import VerifyEmailClient from "./VerifyEmailClient";

export const dynamic = "force-dynamic";

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto p-6">
          <p className="text-sm text-gray-600">Loading verification…</p>
        </div>
      }
    >
      <VerifyEmailClient />
    </Suspense>
  );
}
