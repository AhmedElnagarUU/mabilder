const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_TRACKED_CLIENTS = 10_000;

type Attempts = { count: number; resetAt: number };

// In memory and per server process: enough to slow down password guessing.
const failedByClient = new Map<string, Attempts>();

export function isThrottled(clientId: string, nowMs: number): boolean {
  const attempts = failedByClient.get(clientId);

  if (!attempts || attempts.resetAt <= nowMs) {
    return false;
  }

  return attempts.count >= MAX_FAILED_ATTEMPTS;
}

// Keeps the map small under an attack from many addresses: expired entries go first, then the oldest.
function makeRoom(nowMs: number): void {
  if (failedByClient.size < MAX_TRACKED_CLIENTS) {
    return;
  }

  for (const [clientId, attempts] of failedByClient) {
    if (attempts.resetAt <= nowMs) {
      failedByClient.delete(clientId);
    }
  }

  const [oldest] = failedByClient.keys();

  if (oldest !== undefined && failedByClient.size >= MAX_TRACKED_CLIENTS) {
    failedByClient.delete(oldest);
  }
}

export function recordFailedLogin(clientId: string, nowMs: number): void {
  const attempts = failedByClient.get(clientId);

  if (!attempts || attempts.resetAt <= nowMs) {
    makeRoom(nowMs);
    failedByClient.set(clientId, { count: 1, resetAt: nowMs + WINDOW_MS });
    return;
  }

  attempts.count += 1;
}

export function clearFailedLogins(clientId: string): void {
  failedByClient.delete(clientId);
}
