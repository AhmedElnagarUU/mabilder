"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { chipClass } from "@/features/shop/components/styles";
import { Toggle } from "@/features/shop/components/toggle";
import type { StoreEnding } from "@/features/stores/ending";
import { TextField } from "./fields";

// ready: what the store says while the seller wrote nothing.
type Props = { ending: StoreEnding; ready: string; onChange: (ending: StoreEnding, field?: string) => void };

// The line above the name of the store: the delivery price, the seller's own words, or nothing.
export function TopLineTool({ ending, ready, onChange }: Props) {
  const t = useTranslations("shop.customize.topLine");
  const { top } = ending;
  const [own, setOwn] = useState(top.text !== "");
  const change = (changes: Partial<StoreEnding["top"]>, field?: string) => onChange({ ...ending, top: { ...top, ...changes } }, field);

  function choose(next: boolean): void {
    setOwn(next);

    if (!next && top.text) {
      change({ text: "" });
    }
  }

  return (
    <div className="space-y-4">
      <Toggle label={t("show")} hint={t("showHint")} checked={!top.hidden} onChange={(shown) => change({ hidden: !shown })} />
      {top.hidden ? null : (
        <>
          <div role="group" aria-label={t("says")}>
            <p className="mb-2 text-[15px] font-medium text-soft">{t("says")}</p>
            <div className="flex flex-wrap gap-2">
              {[false, true].map((choice) => (
                <button key={`${choice}`} type="button" aria-pressed={own === choice} onClick={() => choose(choice)} className={chipClass(own === choice)}>
                  {t(choice ? "own" : "price")}
                </button>
              ))}
            </div>
          </div>
          {own ? <TextField label={t("words")} value={top.text} placeholder={ready} max={80} onChange={(text) => change({ text }, "top")} /> : null}
        </>
      )}
    </div>
  );
}

// The WhatsApp link at the end of the menu.
export function MenuWhatsapp({ ending, ready, onChange }: Props) {
  const t = useTranslations("shop.customize.whatsapp");
  const { menu } = ending;
  const change = (changes: Partial<StoreEnding["menu"]>, field?: string) => onChange({ ...ending, menu: { ...menu, ...changes } }, field);

  return (
    <div className="space-y-3">
      <Toggle label={t("show")} hint={t("inMenu")} checked={!menu.hidden} onChange={(shown) => change({ hidden: !shown })} />
      {menu.hidden ? null : <TextField label={t("words")} value={menu.text} placeholder={ready} max={40} onChange={(text) => change({ text }, "menu")} />}
    </div>
  );
}
