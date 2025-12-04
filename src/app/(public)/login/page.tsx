import { Suspense } from "react";
import LoginClient from "./LoginClient";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-slate-800 text-slate-200">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-transparent" />
        </div>
      }
    >
      <LoginClient />
    </Suspense>
  );
}
