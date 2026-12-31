import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Catalog } from "@/features/storefront/components/catalog";
import { deliveryText, InfoStrip } from "@/features/storefront/components/info-strip";
import { loadStorefront } from "@/features/storefront/data";
import { pageMetadata } from "@/features/storefront/metadata";
import { storeStyleKits } from "@/features/storefront/styles/registry";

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
    title: store.name,
    description: store.tagline || t("description", { name: store.name }),
    image: store.coverUrl ?? products[0]?.photos[0] ?? null,
  });
}

export default async function StoreHomePage({ params }: Props) {
  const storefront = await loadStorefront((await params).slug);

  if (!storefront) {
    notFound();
  }

  const { store, products } = storefront;
  setRequestLocale(store.locale);
  const t = await getTranslations({ locale: store.locale, namespace: "storefront" });
  const { Banner } = storeStyleKits[store.style];
  const delivery = await deliveryText(store);

  return (
    <>
      <Banner
        store={store}
        headline={store.headline || t(`fallback.${store.category}.headline`)}
        tagline={store.tagline || t(`fallback.${store.category}.tagline`)}
        action={t("banner.shop")}
        note={t("info.cod")}
        delivery={delivery}
      />
      <Catalog store={store} products={products} />
      <InfoStrip store={store} />
    </>
  );
}
