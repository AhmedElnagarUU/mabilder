import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Checkout } from "@/features/storefront/components/checkout";
import { loadStorefront } from "@/features/storefront/data";
import { pageMetadata } from "@/features/storefront/metadata";
import { ownPhotoPath } from "@/features/uploads/own-photo";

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

  const { store } = storefront;
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.meta" });

  return {
    ...pageMetadata({
      store,
      title: t("cartTitle", { name: store.name }),
      description: t("description", { name: store.name }),
      image: store.coverUrl,
      path: "/cart",
    }),
    robots: { index: false },
  };
}

export default async function CartPage({ params }: Props) {
  const storefront = await loadStorefront((await params).slug);

  if (!storefront) {
    notFound();
  }

  const { store, products } = storefront;
  setRequestLocale(store.locale);

  return (
    <div className="s-checkout s-wrap s-section">
      <Checkout
        // The order form links to no category or page, so their words stay on the server.
        store={{ ...store, categories: [], pages: [] }}
        products={products.map(({ id, name, price, photos, sizes, soldOut }) => ({
          id,
          name,
          price,
          photos: photos.slice(0, 1).map((photo) => ownPhotoPath(photo) ?? photo),
          sizes,
          soldOut,
        }))}
      />
    </div>
  );
}
