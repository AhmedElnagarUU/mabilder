import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { getOwnerCategories } from "@/features/categories/service";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";
import { PageList } from "@/features/store-pages/components/page-list";
import { getOwnerPages } from "@/features/store-pages/service";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/settings/pages">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("nav.pages"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

export default async function StorePagesPage({ params }: PageProps<"/[locale]/shop/settings/pages">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/settings/pages");
  const t = await getTranslations("shop");
  const loaded = await tryLoad(async () => {
    const [owned, groups] = await Promise.all([getOwnerPages(user.id), getOwnerCategories(user.id)]);
    return owned && { pages: owned.pages, categoryCount: groups?.categories.length ?? 0 };
  });

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  return (
    <ShopPage title={t("nav.pages")} subtitle={t("storePages.subtitle")}>
      {loaded?.data ? <PageList {...loaded.data} /> : <LoadFailed />}
    </ShopPage>
  );
}
