"use client";

import React from "react";
import { useAuthRefresh } from "@/hooks/useAuthRefresh";

/**
 * SessionClientBridge
 * --------------------
 * Runs client-only session effects like auto-refresh and graceful logout.
 * Mounted inside the server-side SessionBridge.
 */
export default function SessionClientBridge({
  children,
}: {
  children: React.ReactNode;
}) {
  useAuthRefresh();
  return <>{children}</>;
}
