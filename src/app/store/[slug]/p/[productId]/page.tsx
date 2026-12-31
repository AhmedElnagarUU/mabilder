import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BuyBox } from "@/features/storefront/components/buy-box";
import { Gallery } from "@/features/storefront/components/gallery";
import { InfoStrip } from "@/features/storefront/components/info-strip";
import { Price } from "@/features/storefront/components/price";
import { loadStorefront } from "@/features/storefront/data";
import { storeHref } from "@/features/storefront/links";
import { pageMetadata } from "@/features/storefront/metadata";
import { storeStyleKits } from "@/features/storefront/styles/registry";

export const dynamic = "force-static";
export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string; productId: string }> };

async function loadProduct(params: Props["params"]) {
  const { slug, productId } = await params;
  const storefront = await loadStorefront(slug);
  const product = storefront?.products.find((item) => item.id === productId);

  return storefront && product ? { ...storefront, product } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await loadProduct(params);

  if (!found) {
    return {};
  }

  const { store, product } = found;
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.meta" });

  return pageMetadata({
    store,
    title: `${product.name} · ${store.name}`,
    description: product.description.slice(0, 160) || t("description", { name: store.name }),
    image: product.photos[0],
    path: `/p/${product.id}`,
  });
}

export default async function ProductPage({ params }: Props) {
  const found = await loadProduct(params);

  if (!found) {
    notFound();
  }

  const { store, products, product } = found;
  setRequestLocale(store.locale);
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.product" });
  const { ProductCard, gridClass } = storeStyleKits[store.style];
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
        <Link href={storeHref(store.slug)} className="inline-flex min-h-11 items-center gap-2 text-sm text-muted">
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
            <BuyBox
              key={product.id}
              slug={store.slug}
              productId={product.id}
              sizes={product.sizes}
              soldOut={product.soldOut}
              price={price}
            />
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
          <ul className={gridClass}>
            {others.map((item) => (
              <ProductCard key={item.id} store={store} product={item} />
            ))}
          </ul>
        </section>
      ) : null}
      <InfoStrip store={store} />
    </>
  );
}
