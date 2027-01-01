"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { formatMoney } from "../../stores/money";
import type { StoreCurrency, StoreLocale } from "../../stores/types";
import { lineKey, removeLine, setQuantity, type CartLine, type CartProduct } from "../cart";
import { updateCart } from "../cart-store";
import { storeHref } from "../links";
import { Photo } from "./photo";
import { QuantityStepper } from "./quantity-stepper";

export function CartLines({
  slug,
  lines,
  products,
  currency,
  locale,
  unavailableIds,
}: {
  slug: string;
  lines: CartLine[];
  products: CartProduct[];
  currency: StoreCurrency;
  locale: StoreLocale;
  unavailableIds: string[];
}) {
  const t = useTranslations("storefront.cart");

  return (
    <ul className="flex flex-col gap-3">
      {lines.map((line) => {
        const product = products.find((item) => item.id === line.productId);

        if (!product) {
          return null;
        }

        const key = lineKey(line);
        const unavailable = product.soldOut || unavailableIds.includes(product.id);

        return (
          <li key={key} data-unavailable={unavailable || undefined} className="s-line">
            <Link href={storeHref(slug, `/p/${product.id}`)} className="s-line-photo">
              <Photo src={product.photos[0]} alt={product.name} width={200} height={260} sizes="6rem" className="h-full w-full" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="font-display text-lg leading-tight break-words">{product.name}</p>
              {line.size ? <p className="text-sm text-muted">{t("size", { size: line.size })}</p> : null}
              <p className="s-price">{formatMoney(product.price * line.quantity, currency, locale)}</p>
              {unavailable ? (
                <p role="alert" className="s-error">
                  {product.soldOut ? t("soldOut") : t("notEnough")}
                </p>
              ) : null}
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <QuantityStepper
                  value={line.quantity}
                  onChange={(quantity) => updateCart(slug, (current) => setQuantity(current, key, quantity))}
                />
                <button
                  type="button"
                  onClick={() => updateCart(slug, (current) => removeLine(current, key))}
                  aria-label={t("removeItem", { name: product.name })}
                  className="min-h-11 min-w-11 text-sm underline underline-offset-4"
                >
                  {t("remove")}
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
