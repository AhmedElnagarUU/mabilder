import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { CategoryList } from "@/features/categories/components/category-list";
import { getOwnerCategories } from "@/features/categories/service";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ProductTabs } from "@/features/shop/components/product-tabs";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/categories">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("nav.categories"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

export default async function CategoriesPage({ params }: PageProps<"/[locale]/shop/categories">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/categories");
  const t = await getTranslations("shop");
  const loaded = await tryLoad(() => getOwnerCategories(user.id));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  return (
    <ShopPage title={t("nav.categories")} subtitle={t("categoriesPage.subtitle")}>
      <ProductTabs />
      {loaded?.data ? <CategoryList categories={loaded.data.categories} /> : <LoadFailed />}
    </ShopPage>
  );
}
