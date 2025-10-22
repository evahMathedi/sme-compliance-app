// src/lib/validation/auth.ts

/**
 * Validates email format using a simple but reliable pattern.
 * - Must contain "@"
 * - Must contain at least one "."
 * - No spaces
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Validates password against strong policy:
 * - Minimum 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one digit
 * - At least one special character
 *
 * Returns an array of human-readable error messages.
 * If array is empty, password is valid.
 */
export function validatePassword(password: string): string[] {
  const errors: string[] = [];

  if (!password || password.trim() === "") {
    errors.push("Password is required");
    return errors;
  }

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long");
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("Password must include at least one uppercase letter");
  }
  if (!/[a-z]/.test(password)) {
    errors.push("Password must include at least one lowercase letter");
  }
  if (!/[0-9]/.test(password)) {
    errors.push("Password must include at least one number");
  }
  if (!/[!@#$%^&*(),.?":{}|<>_\-+=~`[\]\\;'\/]/.test(password)) {
    errors.push("Password must include at least one special character");
  }

  return errors;
}

/**
 * Validates email AND password together.
 * Returns an array of error messages.
 * This is useful in signup/login forms.
 */
export function validateCredentials(email: string, password: string): string[] {
  const errors: string[] = [];

  // Email validation
  if (!email || email.trim() === "") {
    errors.push("Email is required");
  } else if (!isValidEmail(email)) {
    errors.push("Email is not valid");
  }

  // Password validation
  const passwordErrors = validatePassword(password);
  errors.push(...passwordErrors);

  return errors;
}
