import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HomeView } from "@/features/storefront/components/views/home-view";
import { loadStorefront } from "@/features/storefront/data";
import { pageMetadata } from "@/features/storefront/metadata";
import { storeJsonLd } from "@/features/storefront/seo/json-ld";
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
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.meta" });

  return pageMetadata({
    store,
    title: store.seo.title || store.name,
    description: store.seo.description || store.tagline || t("description", { name: store.name }),
    image: store.seo.shareImageUrl ?? store.coverUrl ?? products[0]?.photos[0] ?? store.logo?.url ?? null,
  });
}

export default async function StoreHomePage({ params }: Props) {
  const storefront = await loadStorefront((await params).slug);

  if (!storefront) {
    notFound();
  }

  const { store, products } = storefront;
  setRequestLocale(store.locale);

  return (
    <>
      <JsonLd data={storeJsonLd(store)} />
      <HomeView store={store} products={products} />
    </>
  );
}
