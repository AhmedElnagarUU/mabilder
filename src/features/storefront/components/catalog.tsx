import { useTranslations } from "next-intl";
import type { PublicProduct } from "../../products/types";
import type { StoreDesign } from "../../stores/design";
import type { PublicStore } from "../../stores/types";
import { designOf } from "../look";
import { ProductGrid } from "./product-grid";

const edgeToEdge: StoreDesign["grid"][] = ["tiles", "ruled", "rows"];

export function Catalog({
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
  const t = useTranslations("storefront.catalog");
  const { grid } = designOf(store);
  const width = edgeToEdge.includes(grid) ? "s-bleed" : "s-wrap";

  return (
    <section id="products" aria-labelledby="products-title" className={`${width} s-section`}>
      <h2 id="products-title" className="s-section-title">
        {title ?? t("title")}
        {grid === "ruled" && products.length > 0 ? <span className="s-section-count">{t("count", { count: products.length })}</span> : null}
      </h2>
      <ProductGrid store={store} products={products} base={base} />
    </section>
  );
}
