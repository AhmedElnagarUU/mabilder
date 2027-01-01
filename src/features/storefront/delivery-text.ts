import { getTranslations } from "next-intl/server";
import { formatMoney } from "../stores/money";
import type { PublicStore } from "../stores/types";

// The delivery price the order form really charges.
export async function deliveryText(store: Pick<PublicStore, "locale" | "deliveryFee" | "currency">): Promise<string> {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.info" });

  return store.deliveryFee === 0
    ? t("freeDelivery")
    : t("deliveryFee", { fee: formatMoney(store.deliveryFee, store.currency, store.locale) });
}
