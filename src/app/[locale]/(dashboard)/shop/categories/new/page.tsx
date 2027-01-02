import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { CategoryForm } from "@/features/categories/components/category-form";
import { loadCategoryForm } from "@/features/categories/load-form";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/categories/new">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("categoriesPage.add"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

export default async function NewCategoryPage({ params }: PageProps<"/[locale]/shop/categories/new">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/categories/new");
  const t = await getTranslations("shop.categoriesPage");
  const loaded = await tryLoad(() => loadCategoryForm(user.id, null));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  return (
    <ShopPage title={t("add")}>
      {loaded?.data ? <CategoryForm {...loaded.data} /> : <LoadFailed />}
    </ShopPage>
  );
}
