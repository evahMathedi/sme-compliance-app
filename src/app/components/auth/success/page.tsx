"use client";

import { useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "next/navigation";

export default function AuthSuccessPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        router.replace("/dashboard"); // or wherever you want
      } else {
        router.replace("/login?error=auth_failed");
      }
    }
  }, [isLoading, isAuthenticated, router]);

  return <div>Loading...</div>;
}
