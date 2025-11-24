"use client";

import LoginForm from "../components/auth/LoginForm";
import { useAuth } from "@/providers/AuthProvider";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { motion } from "framer-motion";

export default function LoginPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const search = useSearchParams();
  const redirect = search.get("redirect") || "/dashboard";

  // If already logged in, send to dashboard
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(redirect);
    }
  }, [isAuthenticated, isLoading, router, redirect]);

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="flex h-screen items-center justify-center bg-slate-800 text-slate-200"
      />
    );
  }

  if (isAuthenticated) {
    return null; // avoid rendering login if already logged in
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-sm bg-white p-6 rounded-xl shadow-sm">
        <h1 className="text-xl font-semibold mb-4 text-center">Log in</h1>
        <LoginForm />
      </div>
    </div>
  );
}
