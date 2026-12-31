// One product, huge, with its name, price and a way to it.
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { fitText } from "../../fit";
import { pageHref } from "../../links";
import { Arrow } from "../arrow";
import { Photo } from "../photo";
import { Price } from "../price";
import { PosterHero } from "./poster";
import type { HeroProps } from "./types";

export async function ProductHero(props: HeroProps) {
  const { store, products, headline, tagline, base } = props;
  const featured = store.design?.sections.find((section) => section.type === "featured");
  const product =
    products.find((item) => item.id === featured?.productId) ?? products.find((item) => !item.soldOut) ?? products[0];

  if (!product) {
    return <PosterHero {...props} />;
  }

  const t = await getTranslations({ locale: store.locale, namespace: "storefront" });
  const href = pageHref(store.slug, base, `/p/${product.id}`);

  return (
    <section className="h-product">
      <Link href={href} className="h-product-shot">
        <Photo src={product.photos[0]} alt={product.name} eager width={1200} height={1500} className="h-product-photo" />
      </Link>
      <div className="h-product-side s-textured">
        <h1 className="h-product-title s-fit" style={fitText(headline)}>
          {headline}
        </h1>
        <p>{tagline}</p>
        <div className="h-product-what">
          <p className="h-product-name">{product.name}</p>
          <Price
            price={product.price}
            oldPrice={product.oldPrice}
            currency={store.currency}
            locale={store.locale}
            oldPriceLabel={t("product.oldPrice")}
            className="h-product-price"
          />
        </div>
        <Link href={href} className="h-product-action">
          {t("hero.view")} <Arrow />
        </Link>
      </div>
    </section>
  );
}
