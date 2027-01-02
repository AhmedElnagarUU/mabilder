import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { getOwnerProducts } from "@/features/products/service";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ProductForm } from "@/features/shop/components/product-form";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";
import { usedCategories } from "@/features/shop/used-categories";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/products/new">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop.meta" });

  return { title: t("productNew"), description: t("description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

export default async function NewProductPage({ params }: PageProps<"/[locale]/shop/products/new">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/products/new");
  const t = await getTranslations("shop.form");
  const loaded = await tryLoad(() => getOwnerProducts(user.id));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  return (
    <ShopPage title={t("titleNew")}>
      {loaded?.data ? (
        <ProductForm
          product={null}
          currency={loaded.data.store.currency}
          categories={usedCategories(loaded.data.products)}
        />
      ) : (
        <LoadFailed />
      )}
    </ShopPage>
  );
}
