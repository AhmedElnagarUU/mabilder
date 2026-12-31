// The categories as large tiles of different sizes; each one filters the products below.
import { getTranslations } from "next-intl/server";
import type { PublicProduct } from "../../../products/types";
import type { PublicStore } from "../../../stores/types";
import { categoriesOf } from "../../categories";
import { Photo } from "../photo";

export async function CategoriesSection({
  store,
  products,
  title,
}: {
  store: PublicStore;
  products: PublicProduct[];
  title?: string;
}) {
  const categories = categoriesOf(products);

  if (categories.length === 0) {
    return null;
  }

  const t = await getTranslations({ locale: store.locale, namespace: "storefront.sections" });

  return (
    <section className="s-wrap s-section">
      <h2 className="s-section-title">{title ?? t("categories")}</h2>
      <ul className="x-categories">
        {categories.map((category, index) => (
          <li key={category}>
            <a href={`#cat-${index}`}>
              <Photo
                src={products.find((product) => product.category === category)!.photos[0]}
                alt=""
                width={900}
                height={900}
                className="x-categories-photo"
              />
              <span className="x-categories-name">{category}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
