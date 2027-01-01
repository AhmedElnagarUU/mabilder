// The order book of a seller without a store. It is kept when a store is created later, and the store's
// numbers go on after it, so every order number of a seller is used once.
import { findStoreByOwner } from "../stores/repository";
import { takeOrderNumber } from "../stores/service";
import type { Store } from "../stores/types";
import { findOwnerOrderCount, incrementOwnerOrderCount } from "./repository";

export function ownerBook(ownerId: string): string {
  return `owner:${ownerId}`;
}

export function bookOf(ownerId: string, store: Store | null): string {
  return store?.id ?? ownerBook(ownerId);
}

export function booksOf(ownerId: string, store: Store | null): string[] {
  return store ? [store.id, ownerBook(ownerId)] : [ownerBook(ownerId)];
}

async function takeStoreNumber(ownerId: string, storeId: string): Promise<{ storeId: string; number: number }> {
  return { storeId, number: await takeOrderNumber(storeId, await findOwnerOrderCount(ownerId)) };
}

export async function takeNumber(ownerId: string, store: Store | null): Promise<{ storeId: string; number: number }> {
  if (store) {
    return takeStoreNumber(ownerId, store.id);
  }

  const number = await incrementOwnerOrderCount(ownerId);
  // A store created at this very moment may have used this number already: then the order is the store's.
  const created = await findStoreByOwner(ownerId);

  return created ? takeStoreNumber(ownerId, created.id) : { storeId: ownerBook(ownerId), number };
}
