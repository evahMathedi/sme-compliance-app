// app/SessionBridge.tsx
import { headers } from "next/headers";
import { AuthProvider } from "@/providers/AuthProvider";
import type { AuthUser } from "@/lib/auth/auth.types";

export default async function SessionBridge({
  children,
}: {
  children: React.ReactNode;
}) {
  const h = await headers();

  let initialUser: AuthUser | null = null;
  const rawUser = h.get("x-user");
  if (rawUser) {
    try {
      initialUser = JSON.parse(rawUser) as AuthUser;
    } catch {
      initialUser = null;
    }
  }

  const rawExp = h.get("x-exp");
  let initialExpiresIn: number | undefined = undefined;
  if (rawExp) {
    const exp = Number(rawExp);
    if (!Number.isNaN(exp)) {
      const now = Math.floor(Date.now() / 1000);
      initialExpiresIn = Math.max(0, exp - now);
    }
  }

  return (
    <AuthProvider
      initialUser={initialUser ?? undefined}
      initialExpiresIn={initialExpiresIn}
    >
      {children}
    </AuthProvider>
  );
}
