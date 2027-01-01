import { getTranslations } from "next-intl/server";
import type { PublicProduct } from "../../products/types";
import type { StoreDesign } from "../../stores/design";
import type { PublicStore } from "../../stores/types";
import { whatsappUrl } from "../links";
import { categoriesOf } from "../categories";
import { designOf } from "../look";
import { cardSizes } from "../photo-sizes";
import { CategoryFilter } from "./category-filter";
import { ProductCard } from "./product-card";

const edgeToEdge: StoreDesign["grid"][] = ["tiles", "ruled", "rows"];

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
  const { grid } = designOf(store);
  const width = edgeToEdge.includes(grid) ? "s-bleed" : "s-wrap";

  return (
    <section id="products" aria-labelledby="products-title" className={`${width} s-section`}>
      {categoriesOf(products).map((category, index) => <span key={category} id={`cat-${index}`} className="s-anchor" />)}
      <h2 id="products-title" className="s-section-title">
        {title ?? t("title")}
        {grid === "ruled" && products.length > 0 ? <span className="s-section-count">{t("count", { count: products.length })}</span> : null}
      </h2>
      {products.length === 0 ? (
        <div className="s-empty">
          <p className="s-empty-title">{t("emptyTitle")}</p>
          <p className="text-muted">{t("emptyText")}</p>
          <a href={whatsappUrl(store.whatsapp)} target="_blank" rel="noopener noreferrer" className="s-button">
            {t("emptyAction")}
          </a>
        </div>
      ) : (
        <CategoryFilter
          allLabel={t("all")}
          groupLabel={t("categories")}
          gridClass={`s-grid s-grid-${grid}`}
          items={products.map((product, index) => ({
            id: product.id,
            category: product.category,
            card: <ProductCard store={store} product={product} grid={grid} eager={index < 2} sizes={cardSizes(grid, index, products.length)} base={base} />,
          }))}
        />
      )}
    </section>
  );
}
