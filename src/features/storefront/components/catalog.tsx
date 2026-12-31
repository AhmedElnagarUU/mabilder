import { getTranslations } from "next-intl/server";
import type { PublicProduct } from "../../products/types";
import type { PublicStore } from "../../stores/types";
import { whatsappUrl } from "../links";
import { storeStyleKits } from "../styles/registry";
import { CategoryFilter } from "./category-filter";

export async function Catalog({
  store,
  products,
}: {
  store: PublicStore;
  products: PublicProduct[];
}) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.catalog" });
  const { ProductCard, gridClass } = storeStyleKits[store.style];

  return (
    <section id="products" aria-labelledby="products-title" className="s-wrap s-section">
      <h2 id="products-title" className="s-section-title">
        {t("title")}
      </h2>
      {products.length === 0 ? (
        <div className="s-empty">
          <p className="font-display text-3xl">{t("emptyTitle")}</p>
          <p className="text-muted">{t("emptyText")}</p>
          <a href={whatsappUrl(store.whatsapp)} target="_blank" rel="noopener noreferrer" className="s-button">
            {t("emptyAction")}
          </a>
        </div>
      ) : (
        <CategoryFilter
          allLabel={t("all")}
          groupLabel={t("categories")}
          gridClass={gridClass}
          items={products.map((product, index) => ({
            id: product.id,
            category: product.category,
            card: <ProductCard store={store} product={product} eager={index < 2} />,
          }))}
        />
      )}
    </section>
  );
}
