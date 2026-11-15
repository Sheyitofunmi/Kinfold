/**
 * A short, safe description of an error for the server log.
 * Logs the name and message only, never the whole object, which can carry request data or keys.
 */
export function describeError(error: unknown): string {
  const text = error instanceof Error ? `${error.name}: ${error.message}` : "Non-error value thrown";
  return text.length > 300 ? `${text.slice(0, 300)}...` : text;
}
