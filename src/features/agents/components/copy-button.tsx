"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { primaryButton } from "@/features/shop/components/styles";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";

export function CopyButton({ text, label, strong = false }: { text: string; label?: string; strong?: boolean }) {
  const t = useTranslations("agents.copy");
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={() => void copy()} className={strong ? primaryButton + " w-full" : buttonClass("secondary", "md", "w-full text-[15px]!")}>
        <Icon name="copy" className="h-5 w-5" />
        <span aria-live="polite">{copied === "yes" ? t("copied") : (label ?? t("copy"))}</span>
      </button>
      {copied === "no" ? <p className="text-[15px] text-warn">{t("failed")}</p> : null}
    </div>
  );
}
