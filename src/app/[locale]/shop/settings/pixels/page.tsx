import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { PixelsForm } from "@/features/shop/components/pixels-form";
import { ShopShell } from "@/features/shop/components/shop-shell";
import { tryLoad } from "@/features/shop/load";
import { requireShopUser } from "@/features/shop/page-user";
import { getOwnerStore } from "@/features/stores/service";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/settings/pixels">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("nav.pixels"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";

export default async function ShopPixelsPage({ params }: PageProps<"/[locale]/shop/settings/pixels">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requireShopUser(locale, "/shop/settings/pixels");
  const t = await getTranslations("shop");
  const loaded = await tryLoad(() => getOwnerStore(user.id));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  return (
    <ShopShell user={user} title={t("nav.pixels")}>
      {loaded?.data ? <PixelsForm pixels={loaded.data.pixels} /> : <LoadFailed />}
    </ShopShell>
  );
}
