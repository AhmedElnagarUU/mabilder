import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AccountSection } from "@/features/shop/components/account-section";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopShell } from "@/features/shop/components/shop-shell";
import { StoreSettingsForm } from "@/features/shop/components/store-settings-form";
import { tryLoad } from "@/features/shop/load";
import { requireShopUser } from "@/features/shop/page-user";
import { getOwnerStore } from "@/features/stores/service";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/settings/general">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("nav.general"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";

export default async function ShopGeneralPage({ params }: PageProps<"/[locale]/shop/settings/general">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requireShopUser(locale, "/shop/settings/general");
  const t = await getTranslations("shop.nav");
  const loaded = await tryLoad(() => getOwnerStore(user.id));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  return (
    <ShopShell user={user} title={t("general")}>
      <div className="space-y-8">
        {loaded?.data ? <StoreSettingsForm initialStore={loaded.data} /> : <LoadFailed />}
        {/* On phones it is on the page My store. */}
        <div className="max-md:hidden">
          <AccountSection />
        </div>
      </div>
    </ShopShell>
  );
}
