"use client";

import { useTranslations } from "next-intl";
import type { PublicProduct } from "@/features/products/types";
import type { StoreDesign } from "@/features/stores/design";
import { checkGrid, offeredGrids } from "../../check-parts";
import { StyleChoice } from "./style-choice";
import { CardPicture, CategoriesPicture, GridPicture, type Look } from "./style-pictures";

type Props = { design: StoreDesign; products: PublicProduct[]; samplePhoto: string; onChange: (design: StoreDesign) => void };

const cards = ["clean", "overlay", "arched", "centered", "framed", "quick", "line", "blocks"] as const;
const categories = ["tiles", "circles", "arches"] as const;
// These draw each product in their own way.
const gridsWithOwnCards: readonly StoreDesign["grid"][] = ["list", "rows", "wall"];

function lookOf({ design, products, samplePhoto }: Omit<Props, "onChange">): Look {
  const photos = products.flatMap((product) => product.photos.slice(0, 1)).slice(0, 4);
  return { palette: design.palette, photos: photos.length > 0 ? photos : [samplePhoto] };
}

export function ProductStyle({ design, products, samplePhoto, onChange }: Props) {
  const t = useTranslations("shop.customize.productStyle");
  const look = lookOf({ design, products, samplePhoto });

  return (
    <>
      <StyleChoice
        label={t("list")}
        names={offeredGrids(products.length)}
        value={design.grid}
        nameOf={(name) => t(`grids.${name}`)}
        picture={(name) => <GridPicture grid={name} look={look} />}
        allowed={(grid) => checkGrid({ ...design, grid }, products).length === 0}
        note={t("needsProducts")}
        onPick={(grid) => onChange({ ...design, grid })}
      />
      {gridsWithOwnCards.includes(design.grid) ? (
        <p className="text-[15px] text-muted">{t("ownCards")}</p>
      ) : (
        <StyleChoice
          label={t("each")}
          names={cards}
          value={design.cards}
          nameOf={(name) => t(`cards.${name}`)}
          picture={(name) => <CardPicture card={name} look={look} />}
          onPick={(card) => onChange({ ...design, cards: card })}
        />
      )}
    </>
  );
}

export function CategoriesStyle({ design, products, samplePhoto, onChange }: Props) {
  const t = useTranslations("shop.customize.productStyle");
  const look = lookOf({ design, products, samplePhoto });

  return (
    <StyleChoice
      label={t("shape")}
      names={categories}
      value={design.categories}
      nameOf={(name) => t(`categories.${name}`)}
      picture={(name) => <CategoriesPicture shape={name} look={look} />}
      onPick={(shape) => onChange({ ...design, categories: shape })}
    />
  );
}
