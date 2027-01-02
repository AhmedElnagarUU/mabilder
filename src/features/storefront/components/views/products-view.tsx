// Every product of the store on one page, by category and in the order the customer chooses.
import { useTranslations } from "next-intl";
import type { PublicProduct } from "../../../products/types";
import type { PublicStore } from "../../../stores/types";
import { Crumbs } from "../crumbs";
import { InfoStrip } from "../info-strip";
import { ProductGrid } from "../product-grid";

export function ProductsView({ store, products, base }: { store: PublicStore; products: PublicProduct[]; base?: string }) {
  const t = useTranslations("storefront");

  return (
    <>
      <div className="s-wrap">
        <Crumbs store={store} base={base} current={t("nav.all")} />
        <h1 className="s-page-title mt-2">{t("nav.all")}</h1>
        <p className="s-page-lead">{t("catalog.allText")}</p>
        <ProductGrid store={store} products={products} base={base} sortable />
      </div>
      <InfoStrip store={store} />
    </>
  );
}
