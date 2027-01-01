import { readAdminConfig } from "./config";
import { isSignedOut, saveSignedOut } from "./signed-out";
import { verifyAdminSession } from "./token";

export const ADMIN_COOKIE_NAME = "admin_session";

function cookieAttributes(maxAgeSeconds: number): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

export function buildSessionCookie(token: string, maxAgeSeconds: number): string {
  return `${ADMIN_COOKIE_NAME}=${token}; ${cookieAttributes(maxAgeSeconds)}`;
}

export function buildClearedCookie(): string {
  return `${ADMIN_COOKIE_NAME}=; ${cookieAttributes(0)}`;
}

function readSessionToken(cookieHeader: string | null): string | null {
  const prefix = `${ADMIN_COOKIE_NAME}=`;
  const pair = cookieHeader
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));

  return pair ? pair.slice(prefix.length) : null;
}

// The signed expiry is checked on every request, not only when the cookie is created.
function readValidExpiry(cookieHeader: string | null): number | null {
  const config = readAdminConfig();
  const token = readSessionToken(cookieHeader);

  return config && token ? verifyAdminSession(token, config.secret, Date.now()) : null;
}

export async function hasValidAdminSession(cookieHeader: string | null): Promise<boolean> {
  const expiresAtMs = readValidExpiry(cookieHeader);
  return expiresAtMs !== null && !(await isSignedOut(expiresAtMs));
}

// Ends the session on the server too, so a copied cookie stops working.
export async function endAdminSession(cookieHeader: string | null): Promise<void> {
  const expiresAtMs = readValidExpiry(cookieHeader);

  if (expiresAtMs !== null) {
    await saveSignedOut(expiresAtMs);
  }
}
