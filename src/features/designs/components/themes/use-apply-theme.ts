import { useState } from "react";
import { sendRequest, type ErrorCode } from "@/features/shop/request";
import type { StoreStyle } from "@/features/stores/types";
import { useRouter } from "@/shared/i18n/navigation";

// beforeId: the earlier look to go back to. style is null after going back.
export type Applied = { style: StoreStyle | null; beforeId: string | null };

// Puts a theme on the store, and brings the earlier look back.
export function useApplyTheme() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<ErrorCode | null>(null);
  const [applied, setApplied] = useState<Applied | null>(null);

  async function send(path: string, body: object, style: StoreStyle | null): Promise<void> {
    setBusy(true);
    setFailure(null);
    setApplied(null);
    const result = await sendRequest<{ beforeId?: string | null }>(path, "POST", body);

    if (result.ok) {
      setApplied({ style, beforeId: style ? (result.data.beforeId ?? null) : null });
      router.refresh();
    } else {
      setFailure(result.code);
    }

    setBusy(false);
  }

  return {
    busy,
    failure,
    applied,
    use: (style: StoreStyle) => send("/api/designs/theme", { style }, style),
    goBack: (draftId: string) => send(`/api/designs/${encodeURIComponent(draftId)}/apply`, {}, null),
  };
}
