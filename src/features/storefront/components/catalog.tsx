import { getTranslations } from "next-intl/server";
import type { PublicProduct } from "../../products/types";
import type { PublicStore } from "../../stores/types";
import { whatsappUrl } from "../links";
import { categoriesOf } from "../categories";
import { resolveLook } from "../look";
import { cardPartsByName, gridClasses } from "../styles/parts";
import { CategoryFilter } from "./category-filter";

export async function Catalog({
  store,
  products,
  base,
  title,
}: {
  store: PublicStore;
  products: PublicProduct[];
  base?: string;
  title?: string;
}) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.catalog" });
  const look = resolveLook(store);
  const ProductCard = cardPartsByName[look.cards];

  return (
    <section id="products" aria-labelledby="products-title" className="s-wrap s-section">
      {look.custom ? categoriesOf(products).map((category, index) => <span key={category} id={`cat-${index}`} />) : null}
      <h2 id="products-title" className="s-section-title">
        {title ?? t("title")}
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
          gridClass={gridClasses[look.grid]}
          items={products.map((product, index) => ({
            id: product.id,
            category: product.category,
            card: <ProductCard store={store} product={product} eager={index < 2} base={base} />,
          }))}
        />
      )}
    </section>
  );
}
