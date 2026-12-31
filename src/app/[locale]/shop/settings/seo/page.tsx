import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { SeoForm } from "@/features/shop/components/seo-form";
import { ShopShell } from "@/features/shop/components/shop-shell";
import { tryLoad } from "@/features/shop/load";
import { requireShopUser } from "@/features/shop/page-user";
import { getOwnerStore } from "@/features/stores/service";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/settings/seo">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("nav.seo"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";

export default async function ShopSeoPage({ params }: PageProps<"/[locale]/shop/settings/seo">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requireShopUser(locale, "/shop/settings/seo");
  const t = await getTranslations("shop");
  const loaded = await tryLoad(() => getOwnerStore(user.id));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  const store = loaded?.data;
  // The text the store page uses on its own, in the store's language.
  const fallback = store
    ? (await getTranslations({ locale: store.locale, namespace: "storefront.meta" }))("description", { name: store.name })
    : "";

  return (
    <ShopShell user={user} title={t("nav.seo")}>
      {store ? <SeoForm store={store} fallbackDescription={fallback} /> : <LoadFailed />}
    </ShopShell>
  );
}
