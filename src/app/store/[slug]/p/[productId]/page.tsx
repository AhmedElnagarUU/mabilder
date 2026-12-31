import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProductView } from "@/features/storefront/components/views/product-view";
import { loadStorefront } from "@/features/storefront/data";
import { pageMetadata } from "@/features/storefront/metadata";
import { ViewProduct } from "@/features/storefront/pixels/view-product";
import { productJsonLd } from "@/features/storefront/seo/json-ld";
import { JsonLd } from "@/features/storefront/seo/json-ld-script";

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
    title: product.seoTitle || `${product.name} · ${store.name}`,
    description: product.seoDescription || product.description.slice(0, 160) || t("description", { name: store.name }),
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

  return (
    <>
      <JsonLd data={productJsonLd(store, product)} />
      <ViewProduct productId={product.id} price={product.price} />
      <ProductView store={store} products={products} product={product} />
    </>
  );
}
