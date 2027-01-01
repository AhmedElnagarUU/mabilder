// One product the seller wants seen, large.
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import type { PublicProduct } from "../../../products/types";
import type { PublicStore } from "../../../stores/types";
import { pageHref } from "../../links";
import { Arrow } from "../arrow";
import { Photo } from "../photo";
import { Price } from "../price";

export async function FeaturedSection({
  store,
  product,
  title,
  base,
}: {
  store: PublicStore;
  product: PublicProduct;
  title?: string;
  base?: string;
}) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront" });
  const href = pageHref(store.slug, base, `/p/${product.id}`);

  return (
    <section className="s-wrap s-section x-featured">
      <h2 className="x-featured-title">{title ?? t("sections.featured")}</h2>
      <Link href={href} className="x-featured-shot">
        <Photo src={product.photos[0]} alt={product.name} sizes="(min-width: 768px) 50vw, 100vw" className="x-featured-photo" />
      </Link>
      <div className="x-featured-text">
        <p className="x-featured-name">{product.name}</p>
        {product.description ? <p className="x-featured-about">{product.description}</p> : null}
        <Price
          price={product.price}
          oldPrice={product.oldPrice}
          currency={store.currency}
          locale={store.locale}
          oldPriceLabel={t("product.oldPrice")}
          className="x-featured-price"
        />
        <Link href={href} className="s-button">
          {t("hero.view")} <span className="ms-2"><Arrow /></span>
        </Link>
      </div>
    </section>
  );
}
