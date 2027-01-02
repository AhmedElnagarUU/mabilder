import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { CustomizeEditor } from "@/features/designs/components/customize/customize-editor";
import { openCustomize } from "@/features/designs/customize";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { tryLoad } from "@/features/shop/load";
import { storeUrl } from "@/features/stores/store-url";
import { redirect } from "@/shared/i18n/navigation";
import { Logo } from "@/shared/ui/logo";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/customize">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return { title: t("customize.pageTitle"), description: t("meta.description") };
}

export const dynamic = "force-dynamic";

// The editor fills the whole screen, so the frame of the other pages is not around it.
export default async function ShopCustomizePage({ params }: PageProps<"/[locale]/shop/customize">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/customize");
  const t = await getTranslations("shop.customize");
  const loaded = await tryLoad(() => openCustomize(user.id, t("designName")));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  if (!loaded?.data) {
    return (
      <main className="mx-auto w-full max-w-md space-y-6 px-4 py-4">
        <Logo href="/shop" />
        <LoadFailed />
      </main>
    );
  }

  return <CustomizeEditor {...loaded.data} storeUrl={storeUrl(loaded.data.store.slug)} />;
}
