import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { ShopPage } from "@/features/shop/components/shop-page";
import { TemplateList } from "@/features/store-pages/components/template-list";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/settings/pages/new">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("storePages.add"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

export default async function ChoosePage({ params }: PageProps<"/[locale]/shop/settings/pages/new">) {
  const { locale } = await params;
  setRequestLocale(locale);

  await requirePageUser(locale, "/shop/settings/pages/new");
  const t = await getTranslations("shop.storePages");

  return (
    <ShopPage title={t("add")} subtitle={t("chooseText")}>
      <TemplateList />
    </ShopPage>
  );
}
