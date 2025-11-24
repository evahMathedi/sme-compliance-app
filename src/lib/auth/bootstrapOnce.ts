let bootstrapped = false;

export async function bootstrapAuthOnce() {
  if (bootstrapped) return;
  bootstrapped = true;

  try {
    // Only run if cookies exist (refresh_token should be present)
    const hasCookies =
      typeof document !== "undefined" &&
      document.cookie.includes("refresh_token=");
    if (!hasCookies) return; // 🧠 Skip for public users

    await fetch("/api/auth/bootstrap", { credentials: "include" });
  } catch {
    // Ignore errors — the API route will clear invalid sessions itself
  }
}
