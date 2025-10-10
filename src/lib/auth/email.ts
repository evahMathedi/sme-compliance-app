export function isValidEmail(email: string): boolean {
  // Stricter regex: prevents consecutive dots, ensures TLD is at least 2 chars
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  // Extra check: no consecutive dots in the local part or domain
  if (email.includes("..")) return false;
  return regex.test(email);
}
