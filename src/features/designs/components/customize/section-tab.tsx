"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { PublicProduct } from "@/features/products/types";
import { FormField } from "@/features/shop/components/form-field";
import { chipClass, panel } from "@/features/shop/components/styles";
import { MAX_DESIGN_SECTIONS, designSectionSchema, type DesignSection } from "@/features/stores/design";
import { categoriesOf } from "@/features/storefront/categories";
import { Icon, type IconName } from "@/shared/ui/icon";
import { finishedSection, moveItem, newSection, type SectionType } from "../../own-sections";
import { SectionFields } from "./section-fields";
import type { SetDesign } from "./types";

const sectionTypes: SectionType[] = designSectionSchema.options.map((option) => option.shape.type.value);

function RowButton({ icon, label, turn = "", disabled, onClick }: { icon: IconName; label: string; turn?: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-11 w-10 shrink-0 place-items-center rounded-lg text-soft outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-25"
    >
      <Icon name={icon} className={`h-4 w-4 ${turn}`} />
    </button>
  );
}

function addableTypes(sections: DesignSection[], products: PublicProduct[]): SectionType[] {
  const used = new Set(sections.map((section) => section.type));

  return sectionTypes.filter((type) => {
    switch (type) {
      case "products":
        return false;
      case "categories":
        return !used.has(type) && categoriesOf(products).length >= 2;
      case "featured":
        return products.length > 0;
      default:
        return true;
    }
  });
}

export function SectionTab({ sections, products, set }: { sections: DesignSection[]; products: PublicProduct[]; set: SetDesign }) {
  const t = useTranslations("shop.customize");
  const [open, setOpen] = useState<number | null>(null);

  function replace(next: DesignSection[], position: number | null): void {
    set({ sections: next }, position === null ? undefined : position + 1);
  }

  function move(from: number, to: number): void {
    replace(moveItem(sections, from, to), to);
    setOpen(null);
  }

  function add(type: SectionType): void {
    replace([...sections, newSection(type, products[0]?.id)], sections.length);
    setOpen(sections.length);
  }

  function remove(index: number): void {
    replace(sections.filter((_, position) => position !== index), null);
    setOpen(null);
  }

  return (
    <>
      <ol className="space-y-2">
        {sections.map((section, index) => {
          const label = t(`sections.${section.type}`);

          return (
            <li key={index} className={`${panel} py-2!`}>
              <div className="flex items-center">
                <button
                  type="button"
                  aria-expanded={open === index}
                  onClick={() => setOpen(open === index ? null : index)}
                  className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg text-start text-base text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                >
                  <Icon name="chevron" className={`h-4 w-4 shrink-0 text-muted ${open === index ? "rotate-180" : ""}`} />
                  <span className="min-w-0">
                    <span className="block">{label}</span>
                    {finishedSection(section) ? null : <span className="block text-[14px] text-danger">{t("unfinished")}</span>}
                  </span>
                </button>
                <RowButton icon="arrow" turn="-rotate-90" label={t("moveUp", { name: label })} disabled={index === 0} onClick={() => move(index, index - 1)} />
                <RowButton icon="arrow" turn="rotate-90" label={t("moveDown", { name: label })} disabled={index === sections.length - 1} onClick={() => move(index, index + 1)} />
                {section.type === "products" ? (
                  <span className="w-10 shrink-0" />
                ) : (
                  <RowButton icon="trash" label={t("removeSection", { name: label })} onClick={() => remove(index)} />
                )}
              </div>
              {open === index ? (
                <SectionFields
                  section={section}
                  products={products}
                  onChange={(changed) => replace(sections.map((item, position) => (position === index ? changed : item)), index)}
                />
              ) : null}
            </li>
          );
        })}
      </ol>

      {sections.length < MAX_DESIGN_SECTIONS ? (
        <FormField group label={t("addSection")}>
          <div className="flex flex-wrap gap-2">
            {addableTypes(sections, products).map((type) => (
              <button key={type} type="button" onClick={() => add(type)} className={chipClass(false)}>
                <Icon name="plus" className="h-4 w-4" />
                {t(`sections.${type}`)}
              </button>
            ))}
          </div>
        </FormField>
      ) : (
        <p className="text-[15px] text-muted">{t("sectionsFull", { max: MAX_DESIGN_SECTIONS })}</p>
      )}
    </>
  );
}
