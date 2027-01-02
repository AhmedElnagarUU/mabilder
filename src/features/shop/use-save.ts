"use client";

import { useState } from "react";
import { useRouter } from "@/shared/i18n/navigation";
import { sendRequest, type ErrorCode } from "./request";

// Sends one save at a time and keeps what the save bar shows about it.
export function useSave() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<ErrorCode | null>(null);

  function fail(code: ErrorCode): void {
    setDone(false);
    setError(code);
  }

  // null: it failed, and error says why. nextPath: the page to open once it is saved.
  async function send<Data>(path: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body?: unknown, nextPath?: string): Promise<Data | null> {
    setError(null);
    setBusy(true);
    const result = await sendRequest<Data>(path, method, body);

    if (!result.ok) {
      setBusy(false);
      fail(result.code);
      return null;
    }

    if (nextPath) {
      router.push(nextPath);
    } else {
      setBusy(false);
      setDone(true);
    }

    router.refresh();
    return result.data;
  }

  return { busy, done, error, fail, send, edited: () => setDone(false) };
}
