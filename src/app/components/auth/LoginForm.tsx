"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { supabaseBrowser } from "@/utils/supabase/supabaseBrowser";
import ErrorBanner from "../ui/ErrorBanner";

export default function LoginForm() {
  const { login, setUser, isLoading } = useAuth();
  const router = useRouter();
  const search = useSearchParams();

  const redirect = search.get("redirect") || "/dashboard";
  const error = search.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(error);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      // 🔹 Perform login (this sets session + token)
      const res = await login(email, password);

      // 🔹 Update user context explicitly for UI sync
      if (res?.user) setUser(res.user);

      // 🔹 Redirect once authenticated
      router.replace(redirect);
    } catch (e) {
      if (e instanceof Error) {
        setErr(e.message);
      } else {
        setErr("Login failed");
      }
    }
  }

  async function googleLogin() {
    const supabase = supabaseBrowser();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/supabase/exchange?redirectedFrom=${redirect}`,
      },
    });

    if (error) {
      <div className="max-w-2xl mx-auto py-8">
        <ErrorBanner
          tone="error"
          title="Projects Load Failed"
          message={error.message}
        />
      </div>;
    } else if (data?.url) {
      window.location.href = data.url;
    }
  }

  return (
    <main className="max-w-sm mx-auto p-6">
      <h1 className="text-xl font-semibold mb-4">Log in</h1>

      <form onSubmit={onSubmit} className="grid gap-4">
        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Email
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        {/* Password + Forgot link */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <a
              href="/forgot-password"
              className="text-sm text-blue-600 hover:text-blue-500 font-medium transition-colors"
            >
              Forgot password?
            </a>
          </div>
          <input
            type="password"
            placeholder="••••••••"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="border p-2 rounded bg-slate-800 text-white hover:bg-slate-700 transition"
        >
          {isLoading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      {/* Google login */}
      <button
        onClick={googleLogin}
        className="mt-4 border p-2 rounded w-full hover:bg-slate-50 transition"
      >
        Continue with Google
      </button>

      {err && <p className="mt-3 text-red-600 text-sm">{err}</p>}

      <p className="mt-6 text-sm text-gray-600 text-center">
        Don’t have an account?{" "}
        <a
          className="underline text-blue-600 hover:text-blue-500 font-medium"
          href={`/signup?redirect=${encodeURIComponent(redirect)}`}
        >
          Sign up
        </a>
      </p>
    </main>
  );
}
