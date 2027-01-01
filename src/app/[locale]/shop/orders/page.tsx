import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { listOrders } from "@/features/orders/service";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { OrderBoard } from "@/features/shop/components/order-board";
import { ShopShell } from "@/features/shop/components/shop-shell";
import { tryLoad } from "@/features/shop/load";
import { requireShopUser } from "@/features/shop/page-user";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/orders">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop.meta" });

  return { title: t("orders"), description: t("description") };
}

export const dynamic = "force-dynamic";

export default async function ShopOrdersPage({ params }: PageProps<"/[locale]/shop/orders">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requireShopUser(locale, "/shop/orders");
  const t = await getTranslations("shop.orders");
  const loaded = await tryLoad(() => listOrders(user.id));

  return (
    <ShopShell user={user} title={t("title")}>
      {loaded ? <OrderBoard orders={loaded.data} locale={locale === "ar" ? "ar" : "en"} /> : <LoadFailed />}
    </ShopShell>
  );
}
