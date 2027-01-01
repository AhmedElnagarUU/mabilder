"use client";

import { useTranslations } from "next-intl";
import type { PublicProduct } from "@/features/products/types";
import type { DesignSection } from "@/features/stores/design";
import { nichePhoto } from "@/features/stores/niches";
import type { StoreEnding } from "@/features/stores/ending";
import type { StoreCategory } from "@/features/stores/types";
import type { CustomizeStart } from "../../customize";
import { moveItem, sectionProblem } from "../../own-sections";
import type { Starters } from "../../starters";
import type { OwnContent } from "../../types";
import { AddPart } from "./add-part";
import { FooterEditor } from "./footer-editor";
import { InfoEditor } from "./info-editor";
import { PartEditor } from "./part-editor";
import { PartList } from "./part-list";

// The list with the part that was just moved, one open part, or the parts that can be added.
export type PartView = { page: "list"; marked: number | null } | { page: "part"; index: number } | { page: "add" } | { page: "info" } | { page: "footer" };

type Props = {
  content: OwnContent;
  view: PartView;
  category: StoreCategory;
  products: PublicProduct[];
  starters: Starters;
  onView: (view: PartView) => void;
  onOpenFirst: () => void;
  onChange: (sections: DesignSection[], field?: string) => void;
  onEnding: (ending: StoreEnding, field?: string) => void;
  notes: CustomizeStart["defaults"]["notes"];
  about: string;
  // For a part that changes its place: the preview follows it there.
  onPlaced: (sections: DesignSection[], view: PartView) => void;
  onTold: (message: string) => void;
};

function withShown(section: DesignSection, shown: boolean): DesignSection {
  return { ...section, hidden: shown ? undefined : true } as DesignSection;
}

export function PartTool({ content, view, category, products, starters, onView, onOpenFirst, onChange, onEnding, notes, about, onPlaced, onTold }: Props) {
  const t = useTranslations("shop.customize.parts");
  const { sections, palette } = content.design;
  const samplePhoto = nichePhoto(category);
  const replace = (index: number, section: DesignSection, field?: string) =>
    onChange(sections.map((other, position) => (position === index ? section : other)), field && `${index}.${field}`);

  function show(index: number, shown: boolean): void {
    replace(index, withShown(sections[index], shown));

    if (!shown) {
      onTold(t("hidden", { name: t(`names.${sections[index].type}`) }));
    }
  }

  function remove(index: number): void {
    onChange(sections.filter((_, position) => position !== index));
    onView({ page: "list", marked: null });
    onTold(t("removed", { name: t(`names.${sections[index].type}`) }));
  }

  // News belongs on top, everything else under what is already there.
  function add(section: DesignSection): void {
    const onTop = section.type === "banner" || section.type === "ticker";
    onPlaced(onTop ? [section, ...sections] : [...sections, section], { page: "part", index: onTop ? 0 : sections.length });
  }

  if (view.page === "add") {
    return <AddPart starters={starters} palette={palette} products={products} samplePhoto={samplePhoto} onAdd={add} />;
  }

  if (view.page === "info") {
    return <InfoEditor ending={content.ending} ready={notes} onChange={onEnding} />;
  }

  if (view.page === "footer") {
    return <FooterEditor ending={content.ending} about={about} palette={palette} onChange={onEnding} />;
  }

  if (view.page === "part") {
    const section = sections[view.index];

    return (
      <PartEditor
        key={view.index}
        section={section}
        products={products}
        problem={sectionProblem(section, starters)}
        onChange={(changed, field) => replace(view.index, changed, field)}
        onShow={(shown) => show(view.index, shown)}
        onRemove={() => remove(view.index)}
      />
    );
  }

  return (
    <PartList
      sections={sections}
      palette={palette}
      products={products}
      photo={content.coverUrl ?? samplePhoto}
      samplePhoto={samplePhoto}
      marked={view.marked}
      problems={sections.flatMap((section, index) => (sectionProblem(section, starters) ? [index] : []))}
      onOpenFirst={onOpenFirst}
      onOpen={(index) => onView({ page: "part", index })}
      onMove={(from, to) => onPlaced(moveItem(sections, from, to), { page: "list", marked: to })}
      onShow={show}
      onAdd={() => onView({ page: "add" })}
      infoShown={!content.ending.notes.hidden}
      onShowInfo={(shown) => onEnding({ ...content.ending, notes: { ...content.ending.notes, hidden: !shown } })}
      onOpenEnd={(page) => onView({ page })}
    />
  );
}
