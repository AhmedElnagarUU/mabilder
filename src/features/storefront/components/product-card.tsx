// One product in a list. The design's card style only changes how these parts are laid out.
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import type { PublicProduct } from "../../products/types";
import type { StoreDesign } from "../../stores/design";
import type { PublicStore } from "../../stores/types";
import { discountPercent, pageHref } from "../links";
import { designOf } from "../look";
import { cardSizes } from "../photo-sizes";
import { CartTick } from "./cart-tick";
import { PlusIcon } from "./icons";
import { Photo } from "./photo";
import { Price } from "./price";

type Props = { store: PublicStore; product: PublicProduct; grid?: StoreDesign["grid"]; eager?: boolean; sizes?: string; base?: string };

// These grids draw a product in their own way, whatever the design's cards are.
const gridCards: Partial<Record<StoreDesign["grid"], string>> = { list: "row", rows: "row", wall: "hung" };

export async function ProductCard({ store, product, grid = "even", eager, sizes = cardSizes(grid, 1, 2), base }: Props) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.product" });
  const percent = discountPercent(product.price, product.oldPrice);
  const badge = product.soldOut ? t("soldOut") : percent > 0 ? t("off", { percent }) : null;
  const [photo, second] = product.photos;
  const cards = gridCards[grid] ?? designOf(store).cards;

  return (
    <li className={`s-card c-${cards}`}>
      <Link href={pageHref(store.slug, base, `/p/${product.id}`)} className="s-card-link">
          {grid === "list" ? <CartTick slug={store.slug} productId={product.id} label={t("inCart")} /> : null}
        <span className="s-card-media">
          <Photo src={photo} alt={product.name} eager={eager} sizes={sizes} className="s-card-photo" />
          {second ? <Photo src={second} alt="" sizes={sizes} className="s-card-photo s-card-second" /> : null}
          {badge ? <span className={`s-badge ${product.soldOut ? "s-badge-sold" : ""}`}>{badge}</span> : null}
        </span>
        <span className="s-card-text">
          <span className="s-card-name">{product.name}</span>
          {cards === "row" && product.description ? <span className="s-card-about">{product.description}</span> : null}
          <Price
            price={product.price}
            oldPrice={product.oldPrice}
            currency={store.currency}
            locale={store.locale}
            oldPriceLabel={t("oldPrice")}
          />
          {cards === "quick" && !product.soldOut ? (
            <span aria-hidden className="s-card-plus">
              <PlusIcon />
            </span>
          ) : null}
        </span>
      </Link>
    </li>
  );
}
