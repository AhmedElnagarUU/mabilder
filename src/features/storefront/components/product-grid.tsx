// The products with a button for each category. Without products: how to ask the store.
import { useTranslations } from "next-intl";
import type { PublicProduct } from "../../products/types";
import type { PublicStore } from "../../stores/types";
import { whatsappUrl } from "../links";
import { designOf } from "../look";
import { cardSizes } from "../photo-sizes";
import { CategoryFilter } from "./category-filter";
import { ProductCard } from "./product-card";

type Props = { store: PublicStore; products: PublicProduct[]; base?: string; sortable?: boolean };

export function ProductGrid({ store, products, base, sortable = false }: Props) {
  const t = useTranslations("storefront.catalog");
  const { grid } = designOf(store);

  return products.length === 0 ? (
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
      sort={sortable ? { label: t("sort"), newest: t("newest"), cheapest: t("cheapest"), dearest: t("dearest") } : undefined}
      categories={store.categories.map(({ name }) => name)}
      gridClass={`s-grid s-grid-${grid}`}
      items={products.map((product, index) => ({
        id: product.id,
        category: product.category,
        price: product.price,
        card: <ProductCard store={store} product={product} grid={grid} eager={index < 2} sizes={cardSizes(grid, index, products.length)} base={base} />,
      }))}
    />
  );
}
