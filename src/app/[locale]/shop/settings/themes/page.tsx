import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ThemesView } from "@/features/designs/components/themes/themes-view";
import { getShowcase } from "@/features/products/service";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopShell } from "@/features/shop/components/shop-shell";
import { tryLoad } from "@/features/shop/load";
import { requireShopUser } from "@/features/shop/page-user";
import { getOwnerStore } from "@/features/stores/service";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/settings/themes">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("themes.pageTitle"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";

export default async function ShopThemesPage({ params }: PageProps<"/[locale]/shop/settings/themes">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requireShopUser(locale, "/shop/settings/themes");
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
      <ShopShell user={user} title={t("pageTitle")}>
        <LoadFailed />
      </ShopShell>
    );
  }

  const { store, showcase } = loaded.data;
  const { style, category, coverUrl, design } = store;

  return (
    <ShopShell user={user} title={t("pageTitle")} subtitle={t("subtitle")}>
      <ThemesView store={{ style, category, coverUrl, designName: design?.name ?? null }} showcase={showcase} />
    </ShopShell>
  );
}
