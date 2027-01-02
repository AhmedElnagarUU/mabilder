// The page of one product. A preview shows it with buying turned off.
import { getTranslations } from "next-intl/server";
import type { PublicProduct } from "../../../products/types";
import type { PublicStore } from "../../../stores/types";
import { categoryPath } from "../../links";
import { BuyBox } from "../buy-box";
import { Crumbs } from "../crumbs";
import { Gallery } from "../gallery";
import { InfoStrip } from "../info-strip";
import { Price } from "../price";
import { ProductCard } from "../product-card";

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
  const others = products.filter((item) => item.id !== product.id).slice(0, 4);
  const category = store.categories.find(({ name }) => name === product.category);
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
        <Crumbs
          store={store}
          base={base}
          above={category ? [{ label: category.name, path: categoryPath(category.slug) }] : []}
          current={product.name}
        />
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
              <div className="s-product-price">{price}</div>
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
          <ul className={"s-grid s-grid-even"}>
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
