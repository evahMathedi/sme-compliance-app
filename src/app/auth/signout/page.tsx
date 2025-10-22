// /app/logout/page.tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";

export default function LogoutPage() {
  const { logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        await logout();
      } finally {
        router.replace("/login");
      }
    })();
  }, [logout, router]);

  return <main className="p-6">Signing you out…</main>;
}
