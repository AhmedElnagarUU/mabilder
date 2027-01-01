"use client";

import { useTranslations } from "next-intl";
import type { PublicProduct } from "@/features/products/types";
import type { DesignSection, StoreDesign } from "@/features/stores/design";
import { nichePhoto } from "@/features/stores/niches";
import type { StoreCategory } from "@/features/stores/types";
import { moveItem, sectionProblem } from "../../own-sections";
import type { Starters } from "../../starters";
import { AddPart } from "./add-part";
import { PartEditor } from "./part-editor";
import { CategoriesStyle, ProductStyle } from "./product-style";
import { pageList, type Screen } from "./screen";

type Props = {
  design: StoreDesign;
  // The open part, or null while a new one is chosen.
  index: number | null;
  category: StoreCategory;
  products: PublicProduct[];
  starters: Starters;
  onOpen: (screen: Screen) => void;
  onChange: (design: StoreDesign, field?: string) => void;
  // For a part that changes its place: the preview follows it there.
  onPlaced: (design: StoreDesign, index: number) => void;
  onTold: (message: string) => void;
};

function withShown(section: DesignSection, shown: boolean): DesignSection {
  return { ...section, hidden: shown ? undefined : true } as DesignSection;
}

// One part of the page, or the parts that can be added to it.
export function PartTool({ design, index, category, products, starters, onOpen, onChange, onPlaced, onTold }: Props) {
  const t = useTranslations("shop.customize.parts");
  const { sections, palette } = design;
  const samplePhoto = nichePhoto(category);
  const withSections = (next: DesignSection[]): StoreDesign => ({ ...design, sections: next });

  // News belongs on top, everything else under what is already there.
  function add(section: DesignSection): void {
    const onTop = section.type === "banner" || section.type === "ticker";
    onPlaced(withSections(onTop ? [section, ...sections] : [...sections, section]), onTop ? 0 : sections.length);
  }

  if (index === null) {
    return <AddPart starters={starters} palette={palette} products={products} samplePhoto={samplePhoto} onAdd={add} />;
  }

  const section = sections[index];
  const name = t(`names.${section.type}`);
  const replace = (changed: DesignSection, field?: string) =>
    onChange(withSections(sections.map((other, position) => (position === index ? changed : other))), field && `${index}.${field}`);
  const styleProps = { design, products, samplePhoto, onChange };

  function show(shown: boolean): void {
    replace(withShown(section, shown));

    if (!shown) {
      onTold(t("hidden", { name }));
    }
  }

  function remove(): void {
    onChange(withSections(sections.filter((_, position) => position !== index)));
    onOpen(pageList);
    onTold(t("removed", { name }));
  }

  return (
    <PartEditor
      key={index}
      section={section}
      products={products}
      problem={sectionProblem(section, starters)}
      style={section.type === "products" ? <ProductStyle {...styleProps} /> : section.type === "categories" ? <CategoriesStyle {...styleProps} /> : undefined}
      isFirst={index === 0}
      isLast={index === sections.length - 1}
      onChange={replace}
      onMove={(step) => onPlaced(withSections(moveItem(sections, index, index + step)), index + step)}
      onShow={show}
      onRemove={remove}
    />
  );
}
