import { useTranslations } from "next-intl";
import { CashIcon, TruckIcon } from "../../../storefront/components/icons";
import { formatMoney } from "../../../stores/money";
import { deliverySummary } from "../../../stores/shipping";
import type { PublicPage } from "../../types";

export const ORDER_ID = "order";

// A plain link, so it also works before the page's script has loaded.
export function OrderLink({ page }: { page: PublicPage }) {
  const t = useTranslations("offer");

  return (
    <a href={`#${ORDER_ID}`} className="lp-button" data-order-link data-sold={page.product.soldOut || undefined}>
      {t(page.product.soldOut ? "soldOut.short" : "orderNow")}
    </a>
  );
}

// What the order form really does and charges.
export function OrderFacts({ page }: { page: PublicPage }) {
  const t = useTranslations("storefront.info");
  const summary = deliverySummary(page);

  return (
    <ul className="lp-facts">
      <li>
        <CashIcon />
        {t("cod")}
      </li>
      <li>
        <TruckIcon />
        {"fee" in summary ? t(summary.text, { fee: formatMoney(summary.fee, page.currency, page.locale) }) : t(summary.text)}
      </li>
    </ul>
  );
}
