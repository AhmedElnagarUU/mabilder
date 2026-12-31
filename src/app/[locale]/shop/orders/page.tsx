import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requirePageUser } from "@/features/auth/session";
import { listOrders } from "@/features/orders/service";
import { LoadFailed } from "@/features/shop/components/load-failed";
import { OrderBoard } from "@/features/shop/components/order-board";
import { ShopShell } from "@/features/shop/components/shop-shell";
import { tryLoad } from "@/features/shop/load";
import { getOwnerStore } from "@/features/stores/service";
import { redirect } from "@/shared/i18n/navigation";

export async function generateMetadata({ params }: PageProps<"/[locale]/shop/orders">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop.meta" });

  return { title: t("orders"), description: t("description") };
}

export const dynamic = "force-dynamic";

async function loadOrders(ownerId: string) {
  return (await getOwnerStore(ownerId)) ? listOrders(ownerId) : null;
}

export default async function ShopOrdersPage({ params }: PageProps<"/[locale]/shop/orders">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await requirePageUser(locale, "/shop/orders");
  const t = await getTranslations("shop.orders");
  const loaded = await tryLoad(() => loadOrders(user.id));

  if (loaded && !loaded.data) {
    return redirect({ href: "/shop/new", locale });
  }

  return (
    <ShopShell ownerId={user.id} title={t("title")}>
      {loaded?.data ? <OrderBoard orders={loaded.data} locale={locale === "ar" ? "ar" : "en"} /> : <LoadFailed />}
    </ShopShell>
  );
}
