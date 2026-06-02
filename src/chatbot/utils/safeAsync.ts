/**
 * safeAsync — wraps async operations with standardised error logging and fallback.
 *
 * Eliminates 20 instances of the pattern:
 *   try { ... } catch (err) { console.warn('[Module] fn failed:', err); return null; }
 */

type Fallback<T> = T | (() => T);

/** Log warning and return fallback value on error. */
export async function safeAsync<T>(
  fn: () => Promise<T>,
  fallback: Fallback<T>,
  label: string,
): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.warn(`[${label}] failed:`, err);
    return typeof fallback === 'function' ? (fallback as () => T)() : fallback;
  }
}

/** Like safeAsync but returns null on error (convenience overload). */
export async function safeOrNull<T>(fn: () => Promise<T>, label: string): Promise<T | null> {
  return safeAsync(fn, null as T | null, label);
}
