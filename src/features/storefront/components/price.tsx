import { formatMoney } from "../../stores/money";
import type { StoreCurrency, StoreLocale } from "../../stores/types";

export function Price({
  price,
  oldPrice,
  currency,
  locale,
  oldPriceLabel,
  className = "",
}: {
  price: number;
  oldPrice: number | null;
  currency: StoreCurrency;
  locale: StoreLocale;
  oldPriceLabel: string;
  className?: string;
}) {
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className="s-price">{formatMoney(price, currency, locale)}</span>
      {oldPrice ? (
        <s className="s-old-price">
          <span className="sr-only">{oldPriceLabel} </span>
          {formatMoney(oldPrice, currency, locale)}
        </s>
      ) : null}
    </span>
  );
}
