import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { MarketingForm } from "@/features/shop/components/marketing-form";
import { ShopShell } from "@/features/shop/components/shop-shell";
import { tryLoad } from "@/features/shop/load";
import { requireShopUser } from "@/features/shop/page-user";
import { getOwnerStore } from "@/features/stores/service";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/marketing">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("marketing.pageTitle"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";

export default async function ShopMarketingPage({ params }: PageProps<"/[locale]/shop/marketing">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requireShopUser(locale, "/shop/marketing");
  const t = await getTranslations("shop.marketing");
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
    <ShopShell user={user} title={t("pageTitle")}>
      {store ? <MarketingForm store={store} fallbackDescription={fallback} /> : <LoadFailed />}
    </ShopShell>
  );
}
