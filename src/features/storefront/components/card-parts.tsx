// What every style's product card shows; each style arranges it its own way.
import { getTranslations } from "next-intl/server";
import type { PublicProduct } from "../../products/types";
import type { PublicStore } from "../../stores/types";
import { discountPercent, pageHref } from "../links";
import { Price } from "./price";

export type ProductCardProps = { store: PublicStore; product: PublicProduct; eager?: boolean; base?: string };

export async function cardParts({ store, product, base }: ProductCardProps) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.product" });
  const percent = discountPercent(product.price, product.oldPrice);
  const badge = product.soldOut ? t("soldOut") : percent > 0 ? t("off", { percent }) : null;

  return {
    href: pageHref(store.slug, base, `/p/${product.id}`),
    badge: badge ? (
      <span className={`s-badge ${product.soldOut ? "s-badge-sold" : ""}`}>{badge}</span>
    ) : null,
    price: (
      <Price
        price={product.price}
        oldPrice={product.oldPrice}
        currency={store.currency}
        locale={store.locale}
        oldPriceLabel={t("oldPrice")}
      />
    ),
  };
}
