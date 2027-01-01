"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { PublicProduct } from "@/features/products/types";
import { quietButton } from "@/features/shop/components/styles";
import { Toggle } from "@/features/shop/components/toggle";
import type { DesignSection } from "@/features/stores/design";
import { Icon } from "@/shared/ui/icon";
import type { SectionProblem } from "../../own-sections";
import { PartFields } from "./part-fields";
import { isHidden } from "./part-list";

export function PartEditor({
  section, products, problem, style, isFirst, isLast, onChange, onMove, onShow, onRemove,
}: {
  section: DesignSection;
  products: PublicProduct[];
  problem: SectionProblem | null;
  // The ways this kind of part can look, when there are several.
  style?: ReactNode;
  isFirst: boolean;
  isLast: boolean;
  onChange: (section: DesignSection, field?: string) => void;
  onMove: (step: 1 | -1) => void;
  onShow: (shown: boolean) => void;
  onRemove: () => void;
}) {
  const t = useTranslations("shop.customize.parts");

  return (
    <div className="space-y-4">
      {problem ? (
        <p role="status" className="rounded-xl border border-warn/30 bg-warn-soft p-3 text-[15px] text-warn">
          {t(`problems.${problem}`)}
        </p>
      ) : null}
      {style}
      <PartFields section={section} products={products} onChange={onChange} />
      <div className="grid grid-cols-2 gap-2 border-t border-line-soft pt-4">
        {([-1, 1] as const).map((step) => (
          <button key={step} type="button" disabled={step === -1 ? isFirst : isLast} onClick={() => onMove(step)} className={`${quietButton} gap-2 disabled:opacity-40`}>
            <Icon name="chevron" className={`h-4 w-4 ${step === -1 ? "rotate-180" : ""}`} />
            {t(step === -1 ? "up" : "down")}
          </button>
        ))}
      </div>
      {section.type === "products" ? (
        <p className="text-[15px] text-muted">{t("productsNote")}</p>
      ) : (
        <div className="space-y-2">
          <Toggle label={t("showThis")} checked={!isHidden(section)} onChange={onShow} />
          <button type="button" onClick={onRemove} className={`${quietButton} w-full text-danger!`}>
            {t("remove")}
          </button>
        </div>
      )}
    </div>
  );
}
