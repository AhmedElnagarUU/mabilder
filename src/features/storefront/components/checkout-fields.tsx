"use client";

import { useTranslations } from "next-intl";
import type { CheckoutField } from "./order-request";

type TypedField = Exclude<CheckoutField, "governorate">;

// Limits mirror placeOrderSchema; the server checks them again.
const fieldRules: Record<TypedField, { autoComplete: string; min?: number; max: number }> = {
  name: { autoComplete: "name", min: 2, max: 80 },
  phone: { autoComplete: "tel", min: 7, max: 20 },
  city: { autoComplete: "address-level2", min: 2, max: 80 },
  address: { autoComplete: "street-address", min: 5, max: 300 },
  note: { autoComplete: "off", max: 500 },
};

export function Field({ name, invalid }: { name: TypedField; invalid: boolean }) {
  const t = useTranslations("storefront.checkout");
  const { autoComplete, min, max } = fieldRules[name];
  const id = `checkout-${name}`;
  const shared = {
    id,
    name,
    autoComplete,
    minLength: min,
    maxLength: max,
    required: min !== undefined,
    "aria-invalid": invalid || undefined,
    "aria-describedby": invalid ? `${id}-error` : undefined,
    className: "s-input",
  };

  return (
    <div>
      <label htmlFor={id} className="s-label">
        {t(name)}
      </label>
      {name === "address" || name === "note" ? (
        <textarea {...shared} rows={2} />
      ) : (
        <input
          {...shared}
          type={name === "phone" ? "tel" : "text"}
          inputMode={name === "phone" ? "tel" : undefined}
          dir={name === "phone" ? "ltr" : undefined}
        />
      )}
      {invalid ? (
        <p id={`${id}-error`} className="s-error mt-1">
          {t(`fieldErrors.${name}`)}
        </p>
      ) : null}
    </div>
  );
}

// People never see it; a bot that fills every field gives itself away.
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute h-px w-px overflow-hidden opacity-0 [clip-path:inset(50%)]">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" />
    </div>
  );
}
