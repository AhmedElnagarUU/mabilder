import { useState } from "react";
import { sendRequest, type ErrorCode } from "@/features/shop/request";
import type { StoreStyle } from "@/features/stores/types";
import { useRouter } from "@/shared/i18n/navigation";
import type { Applied } from "../../theme-choice";

// Puts a theme on the store, and brings the earlier look back.
export function useApplyTheme(before: Applied | null = null) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<ErrorCode | null>(null);
  const [applied, setApplied] = useState(before);

  async function send(path: string, body: object, style: StoreStyle | null): Promise<Applied | null> {
    setBusy(true);
    setFailure(null);
    setApplied(null);
    const result = await sendRequest<{ beforeId?: string | null }>(path, "POST", body);

    setBusy(false);

    if (!result.ok) {
      setFailure(result.code);
      return null;
    }

    const done = { style, beforeId: style ? (result.data.beforeId ?? null) : null };
    setApplied(done);
    router.refresh();
    return done;
  }

  return {
    busy,
    failure,
    applied,
    apply: (style: StoreStyle) => send("/api/designs/theme", { style }, style),
    goBack: (draftId: string) => send(`/api/designs/${encodeURIComponent(draftId)}/apply`, {}, null),
  };
}
