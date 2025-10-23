// src/app/auth/reset-password/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function ResetPasswordPage() {
  const router = useRouter();
  const sp = useSearchParams();
  const codeFromUrl = sp.get("code") || "";

  const [code, setCode] = useState(codeFromUrl);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setCode(codeFromUrl);
  }, [codeFromUrl]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!code) {
      setStatus("error");
      setMessage("Invalid or missing reset code.");
      return;
    }
    if (!password) {
      setStatus("error");
      setMessage("Password is required.");
      return;
    }
    if (password !== confirm) {
      setStatus("error");
      setMessage("Passwords do not match.");
      return;
    }

    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, password, confirmPassword: confirm }),
      });
      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        // Option A: redirect to login
        router.replace("/login?reset=success");
      } else {
        setStatus("error");
        setMessage(data.error || "Failed to reset password.");
      }
    } catch (err) {
      console.error(err);
      setStatus("error");
      setMessage("An unexpected error occurred.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white shadow-md rounded-lg p-6">
        <h1 className="text-2xl font-semibold text-gray-800 mb-4">
          Reset your password
        </h1>
        <p className="text-gray-600 mb-6">
          Enter a new password for your account.
        </p>

        <form onSubmit={onSubmit} className="space-y-4">
          {/* Hidden code input for robustness (visible if no code in URL) */}
          {!code && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reset Code
              </label>
              <input
                className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring focus:border-blue-300"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste the code from your email link"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              New Password
            </label>
            <input
              type="password"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring focus:border-blue-300"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring focus:border-blue-300"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {status === "error" && (
            <p className="text-red-600 text-sm">{message}</p>
          )}

          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {status === "loading" ? "Updating..." : "Reset Password"}
          </button>
        </form>

        <p className="text-gray-500 text-sm mt-6">
          Forgot how you got here? Use the reset link sent to your email. The
          link includes a code we need to verify this request.
        </p>
      </div>
    </div>
  );
}
