import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { getOwnerProduct, getOwnerProducts } from "@/features/products/service";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ProductForm } from "@/features/shop/components/product-form";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";
import { usedCategories } from "@/features/shop/used-categories";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/products/[productId]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop.meta" });

  return { title: t("productEdit"), description: t("description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

async function loadProduct(ownerId: string, productId: string) {
  const [owned, product] = await Promise.all([getOwnerProducts(ownerId), getOwnerProduct(ownerId, productId)]);
  return { owned, product };
}

export default async function EditProductPage({ params }: PageProps<"/[locale]/shop/products/[productId]">) {
  const { locale, productId } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, `/shop/products/${productId}`);
  const t = await getTranslations("shop.form");
  const loaded = await tryLoad(() => loadProduct(user.id, productId));

  if (loaded && !loaded.data.owned) {
    return redirect({ href: "/shop/new", locale });
  }

  if (loaded && !loaded.data.product) {
    notFound();
  }

  const owned = loaded?.data.owned;
  const product = loaded?.data.product;

  return (
    <ShopPage title={t("titleEdit")}>
      {owned && product ? (
        <ProductForm
          key={product.id}
          product={product}
          currency={owned.store.currency}
          categories={usedCategories(owned.products)}
        />
      ) : (
        <LoadFailed />
      )}
    </ShopPage>
  );
}
