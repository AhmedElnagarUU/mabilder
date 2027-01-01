// The address inside the app of a payment screenshot. It has no user in it: the server takes the signed-in one.
const FILE = /^[0-9a-f-]{36}\.(?:jpg|png|webp)$/;

const PROOFS = "/api/billing/payments/proofs/";

export function proofPath(key: string): string {
  return `${PROOFS}${key.split("/").at(-1)}`;
}

export function isProofPath(value: string): boolean {
  return value.startsWith(PROOFS) && FILE.test(value.slice(PROOFS.length));
}

export function proofKey(userId: string, file: string): string | null {
  return FILE.test(file) ? `users/${userId}/payments/${file}` : null;
}
