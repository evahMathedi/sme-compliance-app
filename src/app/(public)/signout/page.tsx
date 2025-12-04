import { Suspense } from "react";
import LogoutClient from "./LogoutClient";

export const dynamic = "force-dynamic";

export default function LogoutPage() {
  return (
    <Suspense
      fallback={
        <main className="flex h-screen items-center justify-center">
          Signing you out…
        </main>
      }
    >
      <LogoutClient />
    </Suspense>
  );
}
