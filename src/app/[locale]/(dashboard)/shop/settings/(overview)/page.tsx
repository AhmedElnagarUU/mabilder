import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { AccountSection } from "@/features/shop/components/account-section";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopPage } from "@/features/shop/components/shop-page";
import { StoreOverview } from "@/features/shop/components/store-overview";
import { ViewStoreLink } from "@/features/shop/components/view-store-link";
import { tryLoad } from "@/features/shop/load";
import { getOwnerStore } from "@/features/stores/service";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/settings">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop.meta" });

  return { title: t("settings"), description: t("description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

export default async function ShopSettingsPage({ params }: PageProps<"/[locale]/shop/settings">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/settings");
  const t = await getTranslations("shop.settings");
  const loaded = await tryLoad(() => getOwnerStore(user.id));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  const store = loaded?.data;

  return (
    <ShopPage title={t("title")} action={store ? <ViewStoreLink store={store} /> : null}>
      <div className="max-w-xl space-y-8">
        {store ? <StoreOverview store={store} /> : <LoadFailed />}
        <AccountSection />
      </div>
    </ShopPage>
  );
}
