"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/utils/supabase/supabaseBrowser"; // your client helper

export default function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const supabase = supabaseBrowser();
      setLoading(true);
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) throw updateError;

      setInfo("Password updated successfully. You can now log in.");
      setTimeout(() => router.push("/login"), 2000);
    } catch (err: unknown) {
      const defaultMessage = "Password reset failed";
      if (err instanceof Error) {
        setError(err.message || defaultMessage);
      } else if (typeof err === "object" && err !== null && "message" in err) {
        const message = (err as { message?: unknown }).message;
        if (typeof message === "string" && message.trim()) {
          setError(message);
        } else {
          setError(defaultMessage);
        }
      } else {
        setError(defaultMessage);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3">
      <input
        type="password"
        placeholder="New password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="border p-2 rounded"
      />
      <input
        type="password"
        placeholder="Confirm new password"
        required
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        className="border p-2 rounded"
      />
      <button type="submit" disabled={loading} className="border p-2 rounded">
        {loading ? "Resetting..." : "Reset password"}
      </button>

      {info && <p className="text-green-700 text-sm mt-3">{info}</p>}
      {error && <p className="text-red-600 text-sm mt-3">{error}</p>}
    </form>
  );
}
