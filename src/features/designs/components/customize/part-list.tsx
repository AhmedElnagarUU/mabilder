"use client";

import { useTranslations } from "next-intl";
import type { PublicProduct } from "@/features/products/types";
import { MAX_DESIGN_SECTIONS, type DesignSection, type StoreDesign } from "@/features/stores/design";
import { categoriesOf } from "@/features/storefront/categories";
import { Icon } from "@/shared/ui/icon";
import type { OwnContent } from "../../types";
import { EditRow, IconPicture } from "./edit-row";
import { PartPicture } from "./part-picture";
import type { Screen } from "./screen";
import { StoreName } from "./store-name";

export function isHidden(section: DesignSection): boolean {
  return "hidden" in section && section.hidden === true;
}

type Props = {
  content: OwnContent;
  storeName: string;
  // What the store says while the seller wrote nothing.
  defaults: { headline: string; top: string };
  products: PublicProduct[];
  samplePhoto: string;
  // The parts that need the seller.
  problems: number[];
  onOpen: (screen: Screen) => void;
};

// The whole store from top to bottom, with what each part is now.
export function PartList({ content, storeName, defaults, products, samplePhoto, problems, onOpen }: Props) {
  const t = useTranslations("shop.customize");
  const { design, logo, coverUrl, ending } = content;
  const { sections, palette } = design;
  const whatsapp = (hidden: boolean) => t(hidden ? "values.whatsappOff" : "values.whatsappOn");
  const photo = (url: string) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" className="h-full w-full object-cover" />
  );

  return (
    <ul className="space-y-2.5">
      <EditRow
        name={t("screens.top")}
        value={ending.top.hidden ? t("values.hidden") : ending.top.text || defaults.top}
        picture={<IconPicture icon="top-line" />}
        onOpen={() => onOpen({ name: "top" })}
      />
      <EditRow
        name={t("screens.logo")}
        value={logo ? t("logo.mine") : storeName}
        picture={
          <span className="grid h-full w-full place-items-center px-1" style={{ background: palette.background, color: palette.ink }}>
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo.url} alt="" className="max-h-9 max-w-full object-contain" />
            ) : (
              <StoreName fonts={design.fonts} name={[...storeName.trim()].slice(0, 2).join("")} />
            )}
          </span>
        }
        onOpen={() => onOpen({ name: "logo" })}
      />
      <EditRow
        name={t("screens.menu")}
        value={t("values.pair", { first: t("values.categories", { count: categoriesOf(products).length }), second: whatsapp(ending.menu.hidden) })}
        picture={<IconPicture icon="menu" />}
        onOpen={() => onOpen({ name: "menu" })}
      />
      <EditRow
        name={t("screens.first")}
        value={content.headline || defaults.headline}
        picture={photo(coverUrl ?? samplePhoto)}
        onOpen={() => onOpen({ name: "first" })}
      />
      {sections.map((section, index) => (
        <EditRow
          key={index}
          name={t(`parts.names.${section.type}`)}
          value={problems.includes(index) ? t("parts.needsYou") : isHidden(section) ? t("values.hidden") : sectionValue(section, design, products, t)}
          warn={problems.includes(index)}
          picture={
            <span className={`block h-full ${isHidden(section) ? "opacity-40" : ""}`}>
              <PartPicture section={section} palette={palette} products={products} samplePhoto={samplePhoto} />
            </span>
          }
          onOpen={() => onOpen({ name: "part", index })}
        />
      ))}
      <li>
        {sections.length >= MAX_DESIGN_SECTIONS ? (
          <p className="py-2 text-[15px] text-muted">{t("parts.full", { max: MAX_DESIGN_SECTIONS })}</p>
        ) : (
          <button type="button" onClick={() => onOpen({ name: "add" })} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-accent/70 text-base text-accent outline-none focus-visible:ring-2 focus-visible:ring-accent/40">
            <Icon name="plus" className="h-4 w-4" />
            {t("screens.add")}
          </button>
        )}
      </li>
      <EditRow
        name={t("screens.info")}
        value={t(ending.notes.hidden ? "values.hidden" : "values.shown")}
        picture={<IconPicture icon="truck" />}
        onOpen={() => onOpen({ name: "info" })}
      />
      <EditRow
        name={t("screens.footer")}
        value={t("values.pair", { first: t(`ending.tones.${ending.footer.tone}`), second: whatsapp(!ending.footer.help || ending.footer.whatsapp.hidden) })}
        picture={<IconPicture icon="rows" />}
        onOpen={() => onOpen({ name: "footer" })}
      />
    </ul>
  );
}

function sectionValue(section: DesignSection, design: StoreDesign, products: PublicProduct[], t: ReturnType<typeof useTranslations<"shop.customize">>): string {
  switch (section.type) {
    case "products":
      return t("values.pair", { first: t(`productStyle.grids.${design.grid}`), second: t(`productStyle.cards.${design.cards}`) });
    case "categories":
      return t(`productStyle.categories.${design.categories}`);
    case "featured":
      return products.find((product) => product.id === section.productId)?.name ?? "";
    case "gallery":
      return section.title || t("values.photos", { count: section.photoUrls.length });
    case "statement":
      return section.text;
    case "ticker":
      return section.items[0];
    default:
      return section.title;
  }
}
