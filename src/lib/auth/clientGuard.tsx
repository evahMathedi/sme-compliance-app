// /lib/auth/clientGuard.tsx
"use client";

import { useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";

export function useRequireAuth(redirectBase: string = "/login") {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      const redirect = pathname + (search?.toString() ? `?${search}` : "");
      router.replace(
        `${redirectBase}?redirect=${encodeURIComponent(redirect)}`
      );
    }
  }, [isAuthenticated, isLoading, pathname, search, redirectBase, router]);

  return { isAuthenticated, isLoading };
}

export function Protected({
  children,
  fallback = null,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useRequireAuth("/login");

  if (isLoading) return <>{fallback}</>;
  if (!isAuthenticated) return null;
  return <>{children}</>;
}
