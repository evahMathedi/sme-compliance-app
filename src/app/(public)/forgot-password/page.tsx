import { Suspense } from "react";
import ForgotPasswordClient from "./ForgotPasswordClient";

export const dynamic = "force-dynamic";

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="flex h-screen items-center justify-center">
          Preparing reset…
        </main>
      }
    >
      <ForgotPasswordClient />
    </Suspense>
  );
}
