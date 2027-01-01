"use client";

import { useTranslations } from "next-intl";
import { storePath } from "@/features/shop/store-path";
import { Link } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import type { Device } from "./store-frame";

const round = "grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-soft outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-30";

export function TopBar({
  note, device, onDevice, canUndo, onUndo, canPublish, onPublish,
}: {
  // Where the work is kept.
  note: string;
  device: Device;
  onDevice: (device: Device) => void;
  canUndo: boolean;
  onUndo: () => void;
  canPublish: boolean;
  onPublish: () => void;
}) {
  const t = useTranslations("shop.customize");

  return (
    <header className="flex items-center gap-2 border-b border-line bg-surface px-3 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 lg:px-4">
      <Link href={storePath} aria-label={t("leave")} className={round}>
        <Icon name="plus" className="h-5 w-5 rotate-45" />
      </Link>
      <div className="min-w-0 flex-1 px-1">
        <h1 className="truncate text-base font-medium text-ink">{t("pageTitle")}</h1>
        <p aria-live="polite" className="truncate text-[13px] text-muted empty:hidden">{note}</p>
      </div>
      <div role="group" aria-label={t("device.label")} className="hidden gap-1 rounded-full border border-line p-1 lg:flex">
        {(["phone", "computer"] as const).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={device === name}
            onClick={() => onDevice(name)}
            className={`flex min-h-9 items-center gap-2 rounded-full px-4 text-[15px] ${device === name ? "bg-accent/15 text-accent" : "text-soft"}`}
          >
            <Icon name={name === "phone" ? "phone" : "monitor"} className="h-4 w-4" />
            {t(`device.${name}`)}
          </button>
        ))}
      </div>
      <span className="hidden flex-1 lg:block" />
      <button type="button" aria-label={t("undo")} title={t("undo")} disabled={!canUndo} onClick={onUndo} className={round}>
        <Icon name="undo" className="h-5 w-5 rtl:-scale-x-100" />
      </button>
      <button type="button" disabled={!canPublish} onClick={onPublish} className={buttonClass("accent", "md", "min-h-11 px-5! text-base!")}>
        {t("publish.confirm")}
      </button>
    </header>
  );
}
