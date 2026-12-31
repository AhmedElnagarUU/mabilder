import { createHash, randomBytes } from "node:crypto";

export function createSecret(): string {
  return randomBytes(32).toString("base64url");
}

// Also the PKCE S256 transform. The database holds only this, so secrets are compared by lookup.
export function hashSecret(secret: string): string {
  return createHash("sha256").update(secret).digest("base64url");
}
