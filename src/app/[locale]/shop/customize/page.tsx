import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CustomizeForm } from "@/features/designs/components/customize/customize-form";
import { openCustomize } from "@/features/designs/customize";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopShell } from "@/features/shop/components/shop-shell";
import { tryLoad } from "@/features/shop/load";
import { requireShopUser } from "@/features/shop/page-user";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/customize">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("customize.pageTitle"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";

export default async function ShopCustomizePage({ params }: PageProps<"/[locale]/shop/customize">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requireShopUser(locale, "/shop/customize");
  const t = await getTranslations("shop.customize");
  const loaded = await tryLoad(() => openCustomize(user.id, t("designName")));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  return (
    <ShopShell user={user} title={t("pageTitle")} subtitle={t("subtitle")}>
      {loaded?.data ? <CustomizeForm {...loaded.data} /> : <LoadFailed />}
    </ShopShell>
  );
}
