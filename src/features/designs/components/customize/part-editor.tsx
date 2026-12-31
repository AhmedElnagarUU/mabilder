"use client";

import { useTranslations } from "next-intl";
import type { PublicProduct } from "@/features/products/types";
import { quietButton } from "@/features/shop/components/styles";
import { Toggle } from "@/features/shop/components/toggle";
import type { DesignSection } from "@/features/stores/design";
import type { SectionProblem } from "../../own-sections";
import { PartFields } from "./part-fields";
import { isHidden } from "./part-list";

export function PartEditor({
  section, products, problem, onChange, onShow, onRemove,
}: {
  section: DesignSection;
  products: PublicProduct[];
  problem: SectionProblem | null;
  onChange: (section: DesignSection, field?: string) => void;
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
      <PartFields section={section} products={products} onChange={onChange} />
      {section.type === "products" ? (
        <p className="text-[15px] text-muted">{t("productsNote")}</p>
      ) : (
        <div className="space-y-2 border-t border-line-soft pt-2">
          <Toggle label={t("showThis")} checked={!isHidden(section)} onChange={onShow} />
          <button type="button" onClick={onRemove} className={`${quietButton} w-full text-danger!`}>
            {t("remove")}
          </button>
        </div>
      )}
    </div>
  );
}
