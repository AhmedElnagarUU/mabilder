"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { addLine, lineKey } from "../cart";
import { updateCart, useCart } from "../cart-store";
import { storeHref } from "../links";
import { track } from "../pixels/track";
import { QuantityStepper } from "./quantity-stepper";

export function BuyBox({
  slug,
  productId,
  sizes,
  soldOut,
  price,
  unitPrice,
}: {
  slug: string;
  productId: string;
  sizes: string[];
  soldOut: boolean;
  price: ReactNode;
  unitPrice: number;
}) {
  const t = useTranslations("storefront.product");
  const lines = useCart(slug) ?? [];
  const [size, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState<"idle" | "added" | "noSize" | "full">("idle");
  const firstSize = useRef<HTMLInputElement>(null);

  function add(event: FormEvent) {
    event.preventDefault();

    if (sizes.length > 0 && !size) {
      setStatus("noSize");
      firstSize.current?.focus();
      return;
    }

    const line = { productId, size, quantity };
    const fits = addLine(lines, line).some((item) => lineKey(item) === lineKey(line));
    updateCart(slug, (current) => addLine(current, line));
    setStatus(fits ? "added" : "full");

    if (fits) {
      track({ name: "add_to_cart", amount: unitPrice * quantity, ids: [productId] });
    }
  }

  return (
    <form onSubmit={add} className="flex flex-col gap-6">
      {sizes.length > 0 && !soldOut ? (
        <fieldset aria-describedby={status === "noSize" ? "size-error" : undefined}>
          <legend className="s-label">{t("size")}</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((option, index) => (
              <label key={option} className="s-size">
                <input
                  ref={index === 0 ? firstSize : undefined}
                  type="radio"
                  name="size"
                  value={option}
                  checked={size === option}
                  onChange={() => {
                    setSize(option);
                    setStatus("idle");
                  }}
                  className="sr-only"
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
          {status === "noSize" ? (
            <p id="size-error" role="alert" className="s-error mt-2">
              {t("chooseSize")}
            </p>
          ) : null}
        </fieldset>
      ) : null}

      {soldOut ? null : <QuantityStepper value={quantity} onChange={setQuantity} />}

      <div className="s-buybar">
        <div aria-live="polite" className="w-full">
          {status === "added" ? (
            <p className="flex items-center justify-between gap-3 text-sm">
              <span>{t("added")}</span>
              <Link href={storeHref(slug, "/cart")} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
                {t("viewCart")}
              </Link>
            </p>
          ) : null}
          {status === "full" ? <p className="s-error">{t("cartFull")}</p> : null}
        </div>
        <div className="flex w-full items-center gap-4">
          <div className="shrink-0 md:hidden">{price}</div>
          <button type="submit" disabled={soldOut} className="s-button flex-1">
            {soldOut ? t("soldOut") : t("add")}
          </button>
        </div>
      </div>
    </form>
  );
}
