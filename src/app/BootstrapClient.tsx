"use client";

import { useEffect } from "react";
import { bootstrapAuthOnce } from "@/lib/auth/bootstrapOnce";

export function BootstrapClient() {
  useEffect(() => {
    bootstrapAuthOnce();
  }, []);

  return null;
}
