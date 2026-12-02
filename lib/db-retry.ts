/** Erreurs de connexion transitoires (pooler Supabase, réseau). */
function errorText(error: unknown, depth = 0): string {
  if (!error || depth > 4) return "";
  const message = error instanceof Error ? error.message : String(error);
  const cause =
    error instanceof Error
      ? errorText((error as Error & { cause?: unknown }).cause, depth + 1)
      : "";
  return `${message} ${cause}`;
}

export function isTransientDbError(error: unknown): boolean {
  return /connection terminated|connection timeout|ECONNRESET|ETIMEDOUT|ECONNREFUSED|ENOTFOUND|EAI_AGAIN|getaddrinfo|socket hang up|CONTRACT\.MARKER_READ_FAILED|DRIVER\./i.test(
    errorText(error),
  );
}

/**
 * Réessaie une opération base de données lorsque l'échec vient d'une
 * connexion coupée (pooler, réseau), jamais pour une erreur métier.
 */
export async function withDbRetry<T>(
  operation: () => Promise<T>,
  attempts = 4,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (!isTransientDbError(error) || attempt === attempts) throw error;
      await new Promise((resolve) =>
        setTimeout(resolve, 400 * attempt + Math.floor(Math.random() * 150)),
      );
    }
  }

  throw lastError;
}
