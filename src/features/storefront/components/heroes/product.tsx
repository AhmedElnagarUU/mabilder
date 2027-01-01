// One product, large, on the soft colour, with its price and a way to it.
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { pageHref } from "../../links";
import { Photo } from "../photo";
import { Price } from "../price";
import { heroProduct } from "./hero-product";
import { photoHero } from "./photo-hero";
import type { HeroProps } from "./types";

const ShelfHero = photoHero("shelf");

export async function ProductHero(props: HeroProps) {
  const { store, headline, tagline, base } = props;
  const product = heroProduct(props);

  if (!product) {
    return <ShelfHero {...props} />;
  }

  const t = await getTranslations({ locale: store.locale, namespace: "storefront" });
  const href = pageHref(store.slug, base, `/p/${product.id}`);

  return (
    <section className="s-wrap h-product">
      <div className="h-product-box">
        <Link href={href} className="h-product-shot">
          <Photo src={product.photos[0]} alt={product.name} eager width={1200} height={1200} className="h-product-photo" />
        </Link>
        <div className="h-text">
          <h1>{headline}</h1>
          <p>{tagline}</p>
          <div className="h-product-what">
            <p>{product.name}</p>
            <Price
              price={product.price}
              oldPrice={product.oldPrice}
              currency={store.currency}
              locale={store.locale}
              oldPriceLabel={t("product.oldPrice")}
            />
          </div>
          <Link href={href} className="s-button">
            {t("hero.view")}
          </Link>
        </div>
      </div>
    </section>
  );
}
