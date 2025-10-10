export function isValidPassword(password: string): boolean {
  const minLength = 8;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  return (
    password.length >= minLength &&
    hasLower &&
    hasUpper &&
    hasNumber &&
    hasSpecial
  );
}
