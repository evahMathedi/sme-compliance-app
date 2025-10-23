// /app/login/page.tsx
"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { buildGoogleAuthorizeUrl } from "@/lib/auth/oauth";

export default function LoginPage() {
  const { login, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const search = useSearchParams();

  const redirect = search.get("redirect") || "/dashboard";
  const error = search.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(error);

  if (isAuthenticated) {
    router.replace("/dashboard");
    return null;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      await login(email, password);
      router.replace(redirect);
    } catch (e) {
      if (e instanceof Error) {
        setErr(e.message);
      } else {
        setErr("Login failed");
      }
    }
  }

  function googleLogin() {
    try {
      const url = buildGoogleAuthorizeUrl(redirect);
      window.location.href = url;
    } catch (e) {
      if (e instanceof Error) {
        setErr(e.message);
      } else {
        setErr("Google sign-in couldn’t start");
      }
    }
  }

  return (
    <main className="max-w-sm mx-auto p-6">
      <h1 className="text-xl font-semibold mb-4">Log in</h1>

      <form onSubmit={onSubmit} className="grid gap-3">
        <input
          type="email"
          placeholder="Email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="password"
          placeholder="Password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border p-2 rounded"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="border p-2 rounded"
        >
          {isLoading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <button onClick={googleLogin} className="mt-4 border p-2 rounded w-full">
        Continue with Google
      </button>

      {err && <p className="mt-3 text-red-600 text-sm">{err}</p>}

      <p className="mt-6 text-sm text-gray-600">
        Don’t have an account?{" "}
        <a
          className="underline"
          href={`/signup?redirect=${encodeURIComponent(redirect)}`}
        >
          Sign up
        </a>
      </p>
    </main>
  );
}
