"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { primaryButton, secondaryButton } from "@/features/shop/components/styles";

type Answer = "allowed" | "denied";

async function sendAnswer(request: Record<string, string>, allow: boolean): Promise<Response> {
  return fetch("/api/agents/approve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ request, allow }),
  });
}

export function ConnectForm({ request }: { request: Record<string, string> }) {
  const t = useTranslations("agents.connect");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);

  async function reply(allow: boolean): Promise<void> {
    setBusy(true);
    setFailed(false);

    try {
      const response = await sendAnswer(request, allow);

      // The session ended: reloading leads to sign-in and back here.
      if (response.status === 401) {
        window.location.reload();
        return;
      }

      if (!response.ok) {
        throw new Error(`approve failed: ${response.status}`);
      }

      const { redirectTo } = (await response.json()) as { redirectTo: string };
      setAnswer(allow ? "allowed" : "denied");
      window.location.assign(redirectTo);
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  // App addresses such as cursor: open the app and leave this page open.
  if (answer) {
    return (
      <p role="status" className="text-[15px] leading-[1.6] text-ink">
        {t(answer)}
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {failed ? (
        <p role="alert" className="rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-[15px] text-danger">
          {t("failed")}
        </p>
      ) : null}
      <button type="button" disabled={busy} onClick={() => void reply(true)} className={`${primaryButton} w-full`}>
        {t("allow")}
      </button>
      <button type="button" disabled={busy} onClick={() => void reply(false)} className={`${secondaryButton} w-full`}>
        {t("deny")}
      </button>
    </div>
  );
}
