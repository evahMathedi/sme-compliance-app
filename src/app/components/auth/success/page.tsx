"use client";

import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";

export default function AuthSuccessPage() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (isAuthenticated) {
        router.replace("/dashboard"); // or wherever you want
      } else {
        router.replace("/login?error=auth_failed");
      }
    }
  }, [loading, isAuthenticated, router]);

  return <div>Loading...</div>;
}
