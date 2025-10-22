// /lib/auth/authRoutes.ts

export const AUTH_ONLY_PREFIXES = ["/app", "/dashboard", "/account"] as const;
export const GUEST_ONLY_PREFIXES = ["/login", "/signup"] as const;

export function startsWithAnyPrefix(
  pathname: string,
  prefixes: readonly string[]
) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

export function isAuthOnlyPath(pathname: string) {
  return startsWithAnyPrefix(pathname, AUTH_ONLY_PREFIXES);
}

export function isGuestOnlyPath(pathname: string) {
  return startsWithAnyPrefix(pathname, GUEST_ONLY_PREFIXES);
}
