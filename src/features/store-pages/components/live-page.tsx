"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { livePreviewPath, type PagePreviewMessage } from "../live-preview";

// The page as customers would see it, drawn by the store itself while the seller types. Hidden on phones, where it is not even loaded.
export function LivePage({ page, contact }: Omit<PagePreviewMessage, "type">) {
  const t = useTranslations("shop.storePages");
  const frame = useRef<HTMLIFrameElement>(null);
  const shown = useRef({ page, contact });

  function draw(): void {
    frame.current?.contentWindow?.postMessage({ type: "bochke-page-preview", ...shown.current } satisfies PagePreviewMessage, window.location.origin);
  }

  useEffect(() => {
    shown.current = { page, contact };
    draw();
  }, [page, contact]);

  // The store says when it can listen, which may be after the frame has loaded.
  useEffect(() => {
    function onMessage(event: MessageEvent): void {
      if (event.source === frame.current?.contentWindow && event.origin === window.location.origin) {
        draw();
      }
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <div className="hidden lg:sticky lg:top-6 lg:block">
      <p className="mb-1.5 text-[15px] font-medium text-soft">{t("preview")}</p>
      <iframe ref={frame} src={livePreviewPath} title={t("preview")} loading="lazy" className="h-[min(46rem,calc(100dvh-8rem))] w-full rounded-panel border border-line bg-white" />
    </div>
  );
}
