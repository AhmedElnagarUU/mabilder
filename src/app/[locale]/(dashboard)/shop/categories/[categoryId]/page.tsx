import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { CategoryForm } from "@/features/categories/components/category-form";
import { loadCategoryForm } from "@/features/categories/load-form";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/categories/[categoryId]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("categoriesPage.edit"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

export default async function EditCategoryPage({ params }: PageProps<"/[locale]/shop/categories/[categoryId]">) {
  const { locale, categoryId } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, `/shop/categories/${categoryId}`);
  const t = await getTranslations("shop.categoriesPage");
  const loaded = await tryLoad(() => loadCategoryForm(user.id, categoryId));

  if (loaded && !loaded.data?.category) {
    notFound();
  }

  return (
    <ShopPage title={<bdi>{loaded?.data?.category?.name ?? t("edit")}</bdi>}>
      {loaded?.data ? <CategoryForm key={categoryId} {...loaded.data} /> : <LoadFailed />}
    </ShopPage>
  );
}
