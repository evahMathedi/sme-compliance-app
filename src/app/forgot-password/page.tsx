"use client";

import { useState, FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/utils/supabase/client"; // or however you import your client SDK

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setLoading(true);

    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";

      if (!origin) throw new Error("Could not determine site origin.");

      const redirectTo = `${origin}/auth/supabase/exchange?redirectedFrom=/dashboard`;

      const supabase = createSupabaseBrowserClient();

      const { error: supabaseError } =
        await supabase.auth.resetPasswordForEmail(email, { redirectTo });

      if (supabaseError) {
        throw supabaseError;
      }

      setMessage(
        "If that email address exists, a password reset link has been sent."
      );
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-sm mx-auto p-6">
      <h1 className="text-xl font-semibold mb-4">Forgot Password</h1>
      <p className="text-sm text-gray-700 mb-4">
        Enter your email address and we’ll send you a link to reset your
        password.
      </p>

      <form onSubmit={onSubmit} className="grid gap-3">
        <input
          type="email"
          required
          placeholder="Email"
          className="border p-2 rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <button type="submit" disabled={loading} className="border p-2 rounded">
          {loading ? "Sending..." : "Send reset link"}
        </button>
      </form>

      {message && <p className="mt-3 text-green-700 text-sm">{message}</p>}
      {error && <p className="mt-3 text-red-600 text-sm">{error}</p>}
    </main>
  );
}
