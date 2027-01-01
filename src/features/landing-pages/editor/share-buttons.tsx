"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useIsClient } from "@/features/shop/components/use-is-client";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";

export const smallButton = buttonClass("secondary", "md", "px-4! text-[15px]!");

// Without a stores domain the link can be a path, so it is completed with the current address.
function fullUrl(url: string): string {
  return new URL(url, window.location.origin).toString();
}

function whatsappShareUrl(name: string, url: string): string {
  return `https://wa.me/?text=${encodeURIComponent(`${name}\n${fullUrl(url)}`)}`;
}

// Copy the link of a published page, or send it on WhatsApp.
export function ShareButtons({ url, name }: { url: string; name: string }) {
  const t = useTranslations("shop.share");
  const pages = useTranslations("shop.pages");
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const isClient = useIsClient();

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(fullUrl(url));
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  }

  return (
    <>
      <button type="button" onClick={() => void copy()} className={smallButton}>
        <Icon name="copy" className="h-4 w-4" />
        {copied === "yes" ? t("copied") : t("copy")}
      </button>
      <a href={isClient ? whatsappShareUrl(name, url) : url} target="_blank" rel="noopener noreferrer" className={smallButton}>
        <Icon name="whatsapp" className="h-4 w-4" />
        {pages("whatsapp")}
      </a>
      <span aria-live="polite" className="sr-only">
        {copied === "yes" ? t("copied") : ""}
      </span>
      {copied === "no" ? (
        <p role="alert" className="w-full text-[15px] break-all text-warn">
          {t("copyFailed")} <bdi dir="ltr">{url}</bdi>
        </p>
      ) : null}
    </>
  );
}
