"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/shared/ui/icon";
import { secondaryButton } from "./styles";
import { useIsClient } from "./use-is-client";

// Without a stores domain the link can be a path, so it is completed with the current address.
function fullUrl(url: string): string {
  return new URL(url, window.location.origin).toString();
}

export function ShareLink({ url, storeName }: { url: string; storeName: string }) {
  const t = useTranslations("shop.share");
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const isClient = useIsClient();
  const canShare = isClient && typeof navigator.share === "function";

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(fullUrl(url));
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  }

  async function share(): Promise<void> {
    try {
      await navigator.share({ title: storeName, url: fullUrl(url) });
    } catch {
      // The owner closed the share sheet.
    }
  }

  return (
    <div className="space-y-3">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        dir="ltr"
        className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white/[0.04] px-3 py-2 text-[15px] break-all text-accent"
      >
        {url.replace(/^https?:\/\//, "")}
        <Icon name="external" className="h-4 w-4 shrink-0" />
      </a>
      <div className="flex flex-wrap gap-2 [&>button]:flex-1">
        <button type="button" onClick={() => void copy()} className={secondaryButton}>
          <Icon name="copy" className="h-5 w-5" />
          {copied === "yes" ? t("copied") : t("copy")}
        </button>
        {canShare ? (
          <button type="button" onClick={() => void share()} className={secondaryButton}>
            <Icon name="share" className="h-5 w-5" />
            {t("share")}
          </button>
        ) : null}
      </div>
      <p aria-live="polite" className="sr-only">
        {copied === "yes" ? t("copied") : ""}
      </p>
      {copied === "no" ? <p className="text-[15px] text-warn">{t("copyFailed")}</p> : null}
    </div>
  );
}
