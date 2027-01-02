import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { ThemesView } from "@/features/designs/components/themes/themes-view";
import { getShowcase } from "@/features/products/service";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";
import { getOwnerStore } from "@/features/stores/service";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/settings/themes">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("themes.pageTitle"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

export default async function ShopThemesPage({ params }: PageProps<"/[locale]/shop/settings/themes">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/settings/themes");
  const t = await getTranslations("shop.themes");
  const loaded = await tryLoad(async () => {
    const store = await getOwnerStore(user.id);
    return store && { store, showcase: await getShowcase(store.id) };
  });

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  if (!loaded?.data) {
    return (
      <ShopPage title={t("pageTitle")}>
        <LoadFailed />
      </ShopPage>
    );
  }

  const { store, showcase } = loaded.data;
  const { style, category, coverUrl, design } = store;

  return (
    <ShopPage title={t("pageTitle")} subtitle={t("subtitle")}>
      <ThemesView store={{ style, category, coverUrl, designName: design?.name ?? null }} showcase={showcase} />
    </ShopPage>
  );
}
