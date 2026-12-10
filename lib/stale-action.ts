const RELOAD_COOLDOWN_KEY = 'mu_stale_action_reload_ts';
const RELOAD_COOLDOWN_MS = 30_000;

const STALE_ACTION_PATTERNS = [
  'was not found on the server',
  'Failed to find Server Action',
  'ChunkLoadError',
];

function extractErrorMessage(err: unknown): string {
  if (!err) return '';
  if (typeof err === 'string') return err;
  if (err instanceof Error) return `${err.name}: ${err.message}`;
  if (typeof err === 'object') {
    const e = err as { name?: unknown; message?: unknown; digest?: unknown };
    return [e.name, e.message, e.digest]
      .filter((v): v is string => typeof v === 'string')
      .join(' ');
  }
  return '';
}

export function isStaleServerActionError(err: unknown): boolean {
  const message = extractErrorMessage(err);
  if (!message) return false;
  return STALE_ACTION_PATTERNS.some((pattern) => message.includes(pattern));
}

/**
 * Triggers a single full-page reload when a client bundle calls a stale Next.js
 * Server Action ID or chunk hash after a new deployment. Guarded by a 30s
 * sessionStorage cooldown so it can never reload in a loop.
 */
export function recoverIfStaleServerAction(err: unknown): boolean {
  if (typeof window === 'undefined' || !isStaleServerActionError(err)) {
    return false;
  }

  try {
    const now = Date.now();
    const last = Number(window.sessionStorage.getItem(RELOAD_COOLDOWN_KEY) || 0);
    if (Number.isFinite(last) && now - last < RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(RELOAD_COOLDOWN_KEY, String(now));
  } catch {
    // sessionStorage unavailable; still allow a reload
  }

  window.location.reload();
  return true;
}
