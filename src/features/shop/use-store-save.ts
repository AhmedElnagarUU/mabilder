"use client";

import type { Store, UpdateStoreInput } from "@/features/stores/types";
import { useSave } from "./use-save";

// Saves one part of the store.
export function useStoreSave() {
  const { send, ...state } = useSave();

  async function save(changes: UpdateStoreInput): Promise<Store | null> {
    const saved = await send<{ store: Store }>("/api/store", "PATCH", changes);
    return saved && saved.store;
  }

  return { ...state, save };
}
