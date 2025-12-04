import { Suspense } from "react";
import AuthSuccessClient from "./AuthSuccessClient";

export const dynamic = "force-dynamic";

export default function AuthSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="flex h-screen items-center justify-center">
          Processing authentication…
        </main>
      }
    >
      <AuthSuccessClient />
    </Suspense>
  );
}
