/**
 * Execute an async function with retries and exponential backoff.
 *
 * @param fn          The async function to retry
 * @param maxRetries  Maximum number of retry attempts (default 3)
 * @param baseDelay   Base delay in ms between retries (default 1000)
 * @returns           The result of fn() on the first successful attempt
 */
export async function fetchWithRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000,
): Promise<T> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === maxRetries) throw err;
      const delay = baseDelay * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  // TypeScript: unreachable, but keeps the compiler happy
  throw new Error("fetchWithRetry: unexpected fallthrough");
}
