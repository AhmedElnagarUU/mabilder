// The page of one product. A preview shows it with buying turned off.
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import type { PublicProduct } from "../../../products/types";
import type { PublicStore } from "../../../stores/types";
import { pageHref } from "../../links";
import { resolveLook } from "../../look";
import { cardPartsByName, gridClasses } from "../../styles/parts";
import { BuyBox } from "../buy-box";
import { Gallery } from "../gallery";
import { InfoStrip } from "../info-strip";
import { Price } from "../price";

export async function ProductView({
  store,
  products,
  product,
  base,
}: {
  store: PublicStore;
  products: PublicProduct[];
  product: PublicProduct;
  base?: string;
}) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.product" });
  const preview = await getTranslations({ locale: store.locale, namespace: "storefront.preview" });
  const look = resolveLook(store);
  const ProductCard = cardPartsByName[look.cards];
  const others = products.filter((item) => item.id !== product.id).slice(0, 4);
  const price = (
    <Price
      price={product.price}
      oldPrice={product.oldPrice}
      currency={store.currency}
      locale={store.locale}
      oldPriceLabel={t("oldPrice")}
    />
  );

  return (
    <>
      <div className="s-wrap">
        <Link href={pageHref(store.slug, base)} className="inline-flex min-h-11 items-center gap-2 text-sm text-muted">
          <span aria-hidden className="inline-block rtl:rotate-180">
            ←
          </span>
          {t("back")}
        </Link>
        <article className="s-product">
          <Gallery
            photos={product.photos}
            label={t("gallery")}
            photoLabels={product.photos.map((_, index) =>
              t("photo", { name: product.name, number: index + 1, total: product.photos.length }),
            )}
          />
          <div className="flex flex-col gap-6">
            <header className="flex flex-col gap-3">
              <h1 className="s-page-title !mb-0">{product.name}</h1>
              <div className="text-2xl">{price}</div>
            </header>
            {base ? (
              <div className="flex flex-col gap-3">
                {product.sizes.length > 0 ? <p className="text-muted">{product.sizes.join(" · ")}</p> : null}
                <button type="button" disabled className="s-button">
                  {t("add")}
                </button>
                <p className="s-notice">{preview("buy")}</p>
              </div>
            ) : (
              <BuyBox
                key={product.id}
                slug={store.slug}
                productId={product.id}
                sizes={product.sizes}
                soldOut={product.soldOut}
                unitPrice={product.price}
                price={price}
              />
            )}
            {product.description ? (
              <section className="border-t border-line pt-4">
                <h2 className="s-label">{t("description")}</h2>
                <p className="break-words whitespace-pre-line text-muted">{product.description}</p>
              </section>
            ) : null}
          </div>
        </article>
      </div>
      {others.length > 0 ? (
        <section aria-labelledby="more-title" className="s-wrap s-section">
          <h2 id="more-title" className="s-section-title">
            {t("more")}
          </h2>
          <ul className={gridClasses[look.grid]}>
            {others.map((item) => (
              <ProductCard key={item.id} store={store} product={item} base={base} />
            ))}
          </ul>
        </section>
      ) : null}
      <InfoStrip store={store} />
    </>
  );
}
