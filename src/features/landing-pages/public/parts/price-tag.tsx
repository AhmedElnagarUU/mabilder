import { useTranslations } from "next-intl";
import { discountPercent } from "../../../storefront/links";
import { formatMoney } from "../../../stores/money";
import type { PublicPage } from "../../types";

// A discount is only ever worked out from a real old price.
export function PriceTag({ page }: { page: PublicPage }) {
  const t = useTranslations("storefront.product");
  const { price, oldPrice } = page.product;
  const percent = discountPercent(price, oldPrice);
  const money = (amount: number) => formatMoney(amount, page.currency, page.locale);

  return (
    <p className="lp-price">
      <strong>{money(price)}</strong>
      {oldPrice && percent > 0 ? (
        <>
          <s>
            <span className="lp-sr">{t("oldPrice")} </span>
            {money(oldPrice)}
          </s>
          <span className="lp-off">{t("off", { percent })}</span>
        </>
      ) : null}
    </p>
  );
}
