// First screens made of one product: alone on the page, or like a page of a parts catalogue.
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { pageHref } from "../../links";
import { Photo } from "../photo";
import { Price } from "../price";
import { heroProduct } from "./hero-product";
import { headlineSize } from "./letters";
import { photoHero } from "./photo-hero";
import type { HeroProps } from "./types";

const ShelfHero = photoHero("shelf");

export function bigProductHero(name: "alone" | "sheet") {
  return async function BigProductHero(props: HeroProps) {
    const { store, headline, tagline, base } = props;
    const product = heroProduct(props);

    if (!product?.photos[0]) {
      return <ShelfHero {...props} />;
    }

    const t = await getTranslations({ locale: store.locale, namespace: "storefront" });
    const href = pageHref(store.slug, base, `/p/${product.id}`);

    return (
      <section className={`h-big h-${name}`} style={headlineSize(headline)}>
        <div className="h-text">
          <h1>{headline}</h1>
          <p>{tagline}</p>
        </div>
        <Link href={href} className="h-big-shot">
          <Photo src={product.photos[0]} alt={product.name} eager width={1200} height={1200} className="h-big-photo" />
        </Link>
        <div className="h-big-what">
          <p>{product.name}</p>
          <Price
            price={product.price}
            oldPrice={product.oldPrice}
            currency={store.currency}
            locale={store.locale}
            oldPriceLabel={t("product.oldPrice")}
          />
          <Link href={href} className="s-button">
            {t("hero.view")}
          </Link>
        </div>
      </section>
    );
  };
}
