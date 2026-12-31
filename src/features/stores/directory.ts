// All stores of the app, for the admin area only. Owners use service.ts.
import { clearStoreCache } from "./cache";
import {
  countStoreRecords,
  findStoreById,
  findStoreNames,
  findStorePage,
  updateClosedReason,
  type StoreFilter,
} from "./repository";
import type { Store } from "./types";

export function listStores(filter: StoreFilter, skip: number, limit: number): Promise<Store[]> {
  return findStorePage(filter, skip, limit);
}

export function countStores(filter: StoreFilter = {}): Promise<number> {
  return countStoreRecords(filter);
}

// By owner id.
export function listStoreNames(ownerIds?: string[]): Promise<Map<string, { id: string; name: string }>> {
  return findStoreNames(ownerIds);
}

// The seller's own "published" choice stays as it is, so opening again brings back what was there.
export async function setStoreClosed(
  storeId: string,
  reason: string | null,
): Promise<{ store: Store; changed: boolean } | null> {
  const updated = await updateClosedReason(storeId, reason);

  if (updated) {
    clearStoreCache(updated.slug);
    return { store: updated, changed: true };
  }

  const store = await findStoreById(storeId);
  return store && { store, changed: false };
}
