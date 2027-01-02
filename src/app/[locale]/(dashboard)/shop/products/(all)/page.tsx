import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { getOwnerProducts } from "@/features/products/service";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ProductList } from "@/features/shop/components/product-list";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/products">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop.meta" });

  return { title: t("products"), description: t("description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

export default async function ShopProductsPage({ params }: PageProps<"/[locale]/shop/products">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/products");
  const t = await getTranslations("shop.products");
  const loaded = await tryLoad(() => getOwnerProducts(user.id));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  return (
    <ShopPage title={t("title")}>
      {loaded?.data ? (
        <ProductList
          products={loaded.data.products}
          currency={loaded.data.store.currency}
          locale={locale === "ar" ? "ar" : "en"}
        />
      ) : (
        <LoadFailed />
      )}
    </ShopPage>
  );
}
