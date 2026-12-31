"use client";

import { useState } from "react";
import type { Store, UpdateStoreInput } from "@/features/stores/types";
import { useRouter } from "@/shared/i18n/navigation";
import { sendRequest, type ErrorCode } from "./request";

// Saves one part of the store and keeps what the save bar shows about it.
export function useStoreSave() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<ErrorCode | null>(null);

  function fail(code: ErrorCode): void {
    setDone(false);
    setError(code);
  }

  async function save(changes: UpdateStoreInput): Promise<Store | null> {
    setError(null);
    setBusy(true);
    const result = await sendRequest<{ store: Store }>("/api/store", "PATCH", changes);
    setBusy(false);

    if (!result.ok) {
      fail(result.code);
      return null;
    }

    setDone(true);
    router.refresh();
    return result.data.store;
  }

  return { busy, done, error, fail, save, edited: () => setDone(false) };
}
