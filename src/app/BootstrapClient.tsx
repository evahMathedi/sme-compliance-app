"use client";

import { useEffect } from "react";
import { bootstrapAuthOnce } from "@/lib/auth/bootstrapOnce";

export function BootstrapClient() {
  useEffect(() => {
    // ✅ Only attempt bootstrap if a token actually exists
    if (typeof document === "undefined") return;

    const hasToken = document.cookie
      .split(";")
      .some((c) => c.trim().startsWith("sb-access-token="));

    if (!hasToken) {
      // ✅ User is not logged in → skip bootstrap completely
      return;
    }

    bootstrapAuthOnce();
  }, []);

  return null;
}
