import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { AccountSection } from "@/features/shop/components/account-section";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopShell } from "@/features/shop/components/shop-shell";
import { StoreSettingsForm } from "@/features/shop/components/store-settings-form";
import { tryLoad } from "@/features/shop/load";
import { getOwnerStore } from "@/features/stores/service";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/settings">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop.meta" });

  return { title: t("settings"), description: t("description") };
}

export const dynamic = "force-dynamic";

export default async function ShopSettingsPage({ params }: PageProps<"/[locale]/shop/settings">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/settings");
  const t = await getTranslations("shop.settings");
  const loaded = await tryLoad(() => getOwnerStore(user.id));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  return (
    <ShopShell ownerId={user.id} title={t("title")}>
      <div className="space-y-8">
        {loaded?.data ? <StoreSettingsForm initialStore={loaded.data} /> : <LoadFailed />}
        <AccountSection />
      </div>
    </ShopShell>
  );
}
