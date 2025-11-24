// app/SessionBridge.tsx
import { headers } from "next/headers";
import { AuthProvider } from "@/providers/AuthProvider";
import type { AuthUser } from "@/lib/auth/auth.types";
import SessionClientBridge from "./SessionClientBridge";

/**
 * SessionBridge
 * --------------------
 * Server component that bridges Next.js middleware session headers (x-user, x-exp)
 * into the AuthProvider for immediate hydration on the client.
 */
export default async function SessionBridge({
  children,
}: {
  children: React.ReactNode;
}) {
  // 🧩 Grab headers injected by middleware
  const h = await headers();

  let initialUser: AuthUser | null = null;
  const rawUser = h.get("x-user");

  if (rawUser) {
    try {
      // The middleware sets this as JSON.stringify(minimalUser)
      initialUser = JSON.parse(rawUser) as AuthUser;
    } catch (err) {
      console.error("Failed to parse x-user header:", err);
      initialUser = null;
    }
  }

  // 🧩 Parse token expiration timestamp (optional)
  const rawExp = h.get("x-exp");
  let initialExpiresIn: number | undefined = undefined;

  if (rawExp) {
    const exp = Number(rawExp);
    if (!Number.isNaN(exp)) {
      const now = Math.floor(Date.now() / 1000);
      initialExpiresIn = Math.max(0, exp - now);
    }
  }

  // ✅ Provide these directly to the AuthProvider
  return (
    <AuthProvider
      initialUser={initialUser ?? undefined}
      initialExpiresIn={initialExpiresIn}
    >
      <SessionClientBridge>{children}</SessionClientBridge>
    </AuthProvider>
  );
}
