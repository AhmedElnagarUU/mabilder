"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { pixelNames, type PixelName, type StorePixels } from "@/features/stores/marketing";
import { Icon } from "@/shared/ui/icon";
import { PixelSettings } from "./pixel-settings";
import { PlatformIcon } from "./platform-icon";
import { SidePanel } from "./side-panel";
import { panel } from "./styles";

function PlatformRow({ name, id, onOpen }: { name: PixelName; id: string | null; onOpen: () => void }) {
  const t = useTranslations("shop.marketing");

  return (
    <li>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={onOpen}
        className={`${panel} flex w-full items-center gap-4 text-start outline-none transition hover:border-line focus-visible:ring-2 focus-visible:ring-accent/40`}
      >
        <PlatformIcon name={name} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-medium text-ink">{t(`pixels.${name}.name`)}</span>
          <span className={`block truncate text-[15px] ${id ? "text-ok" : "text-muted"}`}>
            {id ? t.rich("pixelOn", { id: () => <bdi dir="ltr">{id}</bdi> }) : t("pixelOff")}
          </span>
        </span>
        <Icon name="chevron" className="h-4 w-4 shrink-0 -rotate-90 text-muted rtl:rotate-90" />
      </button>
    </li>
  );
}

export function PixelList({ pixels }: { pixels: StorePixels }) {
  const t = useTranslations("shop.marketing");
  const common = useTranslations("shop.common");
  const [saved, setSaved] = useState(pixels);
  const [open, setOpen] = useState<PixelName | null>(null);

  function finish(updated: StorePixels): void {
    setSaved(updated);
    setOpen(null);
  }

  return (
    <>
      <p className="mb-4 text-[15px] text-muted">{t("adsHint")}</p>
      <ul className="grid gap-3 lg:grid-cols-2">
        {pixelNames.map((name) => (
          <PlatformRow key={name} name={name} id={saved[name]} onOpen={() => setOpen(name)} />
        ))}
      </ul>
      {open ? (
        <SidePanel
          title={
            <>
              <PlatformIcon name={open} />
              <span className="truncate">{t(`pixels.${open}.name`)}</span>
            </>
          }
          closeLabel={common("close")}
          onClose={() => setOpen(null)}
        >
          <PixelSettings name={open} savedId={saved[open]} onSaved={finish} />
        </SidePanel>
      ) : null}
    </>
  );
}
