"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";

export default function SignupForm() {
  const { signup, isLoading } = useAuth();
  const router = useRouter();
  const search = useSearchParams();
  const redirect = search.get("redirect") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [info, setInfo] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    setInfo(null);
    try {
      await signup(email, password, confirmPassword);
      setInfo("Signup successful. Check your email to verify your account.");
      router.replace(
        `/verify-email?email=${encodeURIComponent(email)}&next=${encodeURIComponent(redirect)}`
      );
    } catch (e) {
      if (e instanceof Error) setErr(e.message);
      else setErr("Signup failed");
    }
  }

  return (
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
      <input
        type="password"
        placeholder="Confirm Password"
        required
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        className="border p-2 rounded"
      />
      <button type="submit" disabled={isLoading} className="border p-2 rounded">
        {isLoading ? "Submitting..." : "Create account"}
      </button>

      {info && <p className="mt-3 text-green-700 text-sm">{info}</p>}
      {err && <p className="mt-3 text-red-600 text-sm">{err}</p>}

      <p className="mt-6 text-sm text-gray-600">
        Already have an account?{" "}
        <a
          className="underline"
          href={`/login?redirect=${encodeURIComponent(redirect)}`}
        >
          Log in
        </a>
      </p>
    </form>
  );
}
