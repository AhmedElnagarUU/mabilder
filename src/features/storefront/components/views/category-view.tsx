// The page of one category: its name, what the seller wrote about it, and its products.
import { useTranslations } from "next-intl";
import Link from "next/link";
import type { PublicProduct } from "../../../products/types";
import type { PublicCategory, PublicStore } from "../../../stores/types";
import { designOf } from "../../look";
import { cardSizes } from "../../photo-sizes";
import { categoryLinks } from "../../page-links";
import { Crumbs } from "../crumbs";
import { InfoStrip } from "../info-strip";
import { Photo } from "../photo";
import { ProductCard } from "../product-card";

type Props = { store: PublicStore; products: PublicProduct[]; category: PublicCategory; base?: string };

export function CategoryView({ store, products, category, base }: Props) {
  const t = useTranslations("storefront.catalog");
  const { grid } = designOf(store);
  const own = products.filter((product) => product.category === category.name);
  const hasPhoto = category.photoUrl !== own[0]?.photos[0];

  return (
    <>
      <div className="s-wrap">
        <Crumbs store={store} base={base} current={category.name} />
        <h1 className="s-page-title mt-2">{category.name}</h1>
        {category.description ? <p className="s-page-lead">{category.description}</p> : null}
        {/* Not the photo of its first product, which is right below. */}
        {hasPhoto ? <Photo src={category.photoUrl} alt="" eager width={1600} height={700} className="s-page-photo" /> : null}
        {store.categories.length > 1 ? (
          <nav aria-label={t("categories")} className="s-chips">
            {categoryLinks(store, base).map(({ href, label }) => (
              <Link key={href} href={href} aria-current={label === category.name ? "page" : undefined} className="s-chip">
                {label}
              </Link>
            ))}
          </nav>
        ) : null}
        <p className="mb-5 text-sm text-muted">{t("count", { count: own.length })}</p>
        <ul className={`s-grid s-grid-${grid}`}>
          {own.map((product, index) => (
            <ProductCard
              key={product.id}
              store={store}
              product={product}
              grid={grid}
              eager={index < 2}
              sizes={cardSizes(grid, index, own.length)}
              base={base}
            />
          ))}
        </ul>
      </div>
      <InfoStrip store={store} />
    </>
  );
}
