"use client";

import { useTranslations } from "next-intl";
import { MAX_LINE_QUANTITY } from "../../orders/limits";

export function QuantityStepper({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const t = useTranslations("storefront.product");

  return (
    <div role="group" aria-label={t("quantity")} className="s-stepper">
      <button type="button" aria-label={t("decrease")} disabled={value <= 1} onClick={() => onChange(value - 1)}>
        −
      </button>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        aria-label={t("increase")}
        disabled={value >= MAX_LINE_QUANTITY}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
