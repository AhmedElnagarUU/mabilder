import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { hasConnection } from "@/features/agents/connections";
import { countNewOrders, listOrders } from "@/features/orders/service";
import { getOwnerProducts } from "@/features/products/service";
import { HomeView } from "@/features/shop/components/home-view";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { ShopShell } from "@/features/shop/components/shop-shell";
import { ViewStoreLink } from "@/features/shop/components/view-store-link";
import { tryLoad } from "@/features/shop/load";
import { requireShopUser } from "@/features/shop/page-user";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop.meta" });

  return { title: t("home"), description: t("description") };
}

export const dynamic = "force-dynamic";

async function loadHome(ownerId: string) {
  const [owned, orders, newOrders, agentConnected] = await Promise.all([
    getOwnerProducts(ownerId),
    listOrders(ownerId),
    countNewOrders(ownerId),
    hasConnection(ownerId),
  ]);

  return owned && { ...owned, latestOrders: orders.slice(0, 3), newOrders, agentConnected };
}

export default async function ShopHomePage({ params }: PageProps<"/[locale]/shop">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requireShopUser(locale, "/shop");
  const t = await getTranslations("shop.home");
  const loaded = await tryLoad(() => loadHome(user.id));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  const home = loaded?.data;

  return (
    <ShopShell
      user={user}
      crumb={t("title")}
      title={home ? t("greeting", { name: home.store.name }) : t("title")}
      subtitle={t("subtitle")}
      action={home ? <ViewStoreLink store={home.store} /> : null}
    >
      {home ? <HomeView {...home} locale={locale === "ar" ? "ar" : "en"} /> : <LoadFailed />}
    </ShopShell>
  );
}
