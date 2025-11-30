export async function withRetry<T>(
  fn: () => Promise<T>,
  retries = 2,
  delay = 600
): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (retries <= 0) throw err;

    await new Promise((r) => setTimeout(r, delay));
    return withRetry(fn, retries - 1, delay * 1.5);
  }
}
