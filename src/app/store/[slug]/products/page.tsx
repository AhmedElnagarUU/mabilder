import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProductsView } from "@/features/storefront/components/views/products-view";
import { loadStorefront } from "@/features/storefront/data";
import { pageMetadata } from "@/features/storefront/metadata";
import { productsPath } from "@/features/storefront/page-links";
import { wordPageJsonLd } from "@/features/storefront/seo/json-ld";
import { JsonLd } from "@/features/storefront/seo/json-ld-script";

export const dynamic = "force-static";
export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const storefront = await loadStorefront((await params).slug);

  if (!storefront) {
    return {};
  }

  const { store, products } = storefront;
  const t = await getTranslations({ locale: store.locale, namespace: "storefront" });

  return pageMetadata({
    store,
    title: `${t("nav.all")} · ${store.name}`,
    description: t("meta.description", { name: store.name }),
    image: products[0]?.photos[0] ?? store.coverUrl,
    path: productsPath,
  });
}

export default async function AllProductsPage({ params }: Props) {
  const storefront = await loadStorefront((await params).slug);

  if (!storefront) {
    notFound();
  }

  const { store, products } = storefront;
  setRequestLocale(store.locale);
  const t = await getTranslations("storefront.nav");

  return (
    <>
      <JsonLd data={wordPageJsonLd(store, t("all"), productsPath)} />
      <ProductsView store={store} products={products} />
    </>
  );
}
