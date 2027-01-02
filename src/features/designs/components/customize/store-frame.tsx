"use client";

import { useRef, type RefObject } from "react";
import { useTranslations } from "next-intl";
import { livePreviewPath } from "@/features/store-pages/live-preview";
import { useBox } from "./use-box";

export type Device = "phone" | "computer";

export const PHONE = { width: 390, height: 844 };
export const COMPUTER_WIDTH = 1280;

// The store itself. On a phone it fills the space; on a computer it is drawn as a phone or as a wide page.
export function StoreFrame({ frame, device, wide }: { frame: RefObject<HTMLIFrameElement | null>; device: Device; wide: boolean }) {
  const t = useTranslations("shop.customize");
  const area = useRef<HTMLDivElement>(null);
  const { width, height } = useBox(area);
  const scale = !wide ? 1 : device === "computer" ? Math.min(1, width / COMPUTER_WIDTH) : Math.min(1, height / PHONE.height);
  const size = !wide ? { width: "100%", height: "100%" } : device === "computer" ? { width: COMPUTER_WIDTH, height: height / scale } : PHONE;

  return (
    <div ref={area} className="absolute inset-0 grid place-items-center lg:inset-6">
      {height > 0 ? (
        <iframe
          ref={frame}
          src={livePreviewPath}
          title={t("preview")}
          className={`absolute top-1/2 left-1/2 border-0 bg-white ${wide ? (device === "phone" ? "rounded-[2.25rem] ring-8 ring-black" : "rounded-xl") : ""}`}
          style={{ ...size, transform: `translate(-50%, -50%) scale(${scale})` }}
        />
      ) : (
        <p className="text-[15px] text-muted">{t("loading")}</p>
      )}
    </div>
  );
}
