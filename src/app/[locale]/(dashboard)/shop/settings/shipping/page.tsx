import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { ShippingForm } from "@/features/shop/components/shipping-form";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopPage } from "@/features/shop/components/shop-page";
import { tryLoad } from "@/features/shop/load";
import { getOwnerStore } from "@/features/stores/service";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/settings/shipping">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("nav.shipping"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";
// Opens again at once for a minute. Every save in the browser clears it.
export const unstable_dynamicStaleTime = 60;

export default async function ShopShippingPage({ params }: PageProps<"/[locale]/shop/settings/shipping">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/settings/shipping");
  const t = await getTranslations("shop");
  const loaded = await tryLoad(() => getOwnerStore(user.id));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  return (
    <ShopPage title={t("nav.shipping")}>
      {loaded?.data ? <ShippingForm store={loaded.data} /> : <LoadFailed />}
    </ShopPage>
  );
}
