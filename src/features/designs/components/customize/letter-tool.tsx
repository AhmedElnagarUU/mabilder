"use client";

import { useTranslations } from "next-intl";
import { designFonts, type StoreDesign } from "@/features/stores/design";
import { cardClass, CardName } from "./fields";
import { StoreName } from "./store-name";

export function LetterTool({ design, storeName, onChange }: { design: StoreDesign; storeName: string; onChange: (design: StoreDesign) => void }) {
  const t = useTranslations("shop.customize.letters");

  return (
    <div role="group" aria-label={t("label")} className="grid grid-cols-2 gap-3">
      {designFonts.map((fonts) => (
        <button key={fonts} type="button" aria-pressed={design.fonts === fonts} onClick={() => onChange({ ...design, fonts })} className={cardClass(design.fonts === fonts)}>
          <span className="grid h-14 place-items-center overflow-hidden px-2 text-ink">
            <StoreName fonts={fonts} name={storeName} />
          </span>
          <CardName selected={design.fonts === fonts}>{t(`names.${fonts}`)}</CardName>
        </button>
      ))}
    </div>
  );
}
