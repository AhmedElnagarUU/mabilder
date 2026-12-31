"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/shared/i18n/navigation";
import { sendRequest, type ErrorCode } from "../request";
import { ErrorMessage } from "./error-message";
import { primaryButton } from "./styles";

export function PublishButton() {
  const t = useTranslations("shop.home");
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ErrorCode | null>(null);

  async function publish(): Promise<void> {
    setBusy(true);
    setError(null);
    const result = await sendRequest("/api/store", "PATCH", { published: true });
    setBusy(false);

    if (result.ok) {
      router.refresh();
    } else {
      setError(result.code);
    }
  }

  return (
    <div className="space-y-3">
      <button type="button" disabled={busy} onClick={() => void publish()} className={`${primaryButton} w-full`}>
        {busy ? t("publishing") : t("steps.publish.action")}
      </button>
      <ErrorMessage code={error} />
    </div>
  );
}
