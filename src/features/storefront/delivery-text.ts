import { getTranslations } from "next-intl/server";
import { formatMoney } from "../stores/money";
import { deliverySummary } from "../stores/shipping";
import type { PublicStore } from "../stores/types";

// The delivery price the order form really charges, or the lowest one when it depends on the place.
export async function deliveryText(store: Pick<PublicStore, "locale" | "deliveryFee" | "currency" | "shipping">): Promise<string> {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront.info" });

  const summary = deliverySummary(store);

  return "fee" in summary ? t(summary.text, { fee: formatMoney(summary.fee, store.currency, store.locale) }) : t(summary.text);
}
