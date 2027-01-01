"use client";

import { useTranslations } from "next-intl";
import type { PublicProduct } from "@/features/products/types";
import type { DesignPalette, DesignSection } from "@/features/stores/design";
import { Icon } from "@/shared/ui/icon";
import type { Starters } from "../../starters";
import { cardClass } from "./fields";
import { PartPicture } from "./part-picture";

const addable = ["categories", "banner", "featured", "story", "gallery", "questions", "statement", "ticker"] as const;

export function AddPart({
  starters, palette, products, samplePhoto, onAdd,
}: {
  starters: Starters;
  palette: DesignPalette;
  products: PublicProduct[];
  samplePhoto: string;
  onAdd: (section: DesignSection) => void;
}) {
  const t = useTranslations("shop.customize.parts");

  return (
    <div className="grid grid-cols-2 gap-3">
      {addable.map((type) => {
        const starter = starters[type];
        const picture: DesignSection = starter ?? (type === "featured" ? { type, productId: "" } : { type: "categories" });

        return (
          <button key={type} type="button" disabled={!starter} onClick={() => starter && onAdd(starter)} className={cardClass(false)}>
            <span className="block h-20">
              <PartPicture section={picture} palette={palette} products={products} samplePhoto={samplePhoto} />
            </span>
            <span className="flex items-center justify-between gap-2 px-1 pt-2 text-start text-base font-medium text-ink">
              {t(`names.${type}`)}
              <Icon name="plus" className="h-4 w-4 shrink-0 text-accent" />
            </span>
            <span className="block px-1 pb-1 text-start text-[15px] leading-snug text-muted">
              {!starter && (type === "featured" || type === "categories") ? t(`missing.${type}`) : t(`about.${type}`)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
