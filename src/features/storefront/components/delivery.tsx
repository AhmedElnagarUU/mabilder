"use client";

// The delivery part of an order form, in a store and on a landing page.
import { useTranslations } from "next-intl";
import { useState } from "react";
import { formatMoney } from "../../stores/money";
import { deliveryFor, placesOf, type DeliveryTerms, type Governorate } from "../../stores/shipping";
import type { StoreLocale } from "../../stores/types";

type Terms = DeliveryTerms & { locale: StoreLocale };

// place is null while none is chosen, also when the seller stopped delivering to the chosen one.
export function useDelivery(terms: Terms) {
  const [chosen, choose] = useState<Governorate | null>(null);
  const places = placesOf(terms);
  const place = places?.find((name) => name === chosen) ?? null;

  return { places, place, choose, feeOf: (subtotal: number) => deliveryFor(terms, place, subtotal) };
}

function useDeliveryWords(terms: Terms) {
  const t = useTranslations("storefront");

  return {
    price: (fee: number) => (fee === 0 ? t("cart.free") : formatMoney(fee, terms.currency, terms.locale)),
    arrives: terms.shipping.days ? t("checkout.arrives", { days: terms.shipping.days }) : null,
  };
}

export function PlaceField({
  terms,
  places,
  place,
  fee,
  invalid,
  onChoose,
}: {
  terms: Terms;
  places: Governorate[];
  place: Governorate | null;
  fee: number | null;
  invalid: boolean;
  onChoose: (place: Governorate | null) => void;
}) {
  const t = useTranslations("storefront");
  const { price, arrives } = useDeliveryWords(terms);
  const wrong = invalid && !place;

  return (
    <div>
      <label htmlFor="checkout-governorate" className="s-label">
        {t("checkout.governorate")}
      </label>
      <select
        id="checkout-governorate"
        name="governorate"
        required
        autoComplete="address-level1"
        className="s-input"
        value={place ?? ""}
        aria-invalid={wrong || undefined}
        aria-describedby="checkout-governorate-note"
        onChange={(event) => onChoose(places.find((name) => name === event.target.value) ?? null)}
      >
        <option value="">{t("checkout.chooseGovernorate")}</option>
        {places.map((name) => (
          <option key={name} value={name}>
            {t(`governorates.${name}`)}
          </option>
        ))}
      </select>
      <p id="checkout-governorate-note" aria-live="polite" className={wrong ? "s-error mt-1" : "s-note"}>
        {wrong ? t("checkout.fieldErrors.governorate") : null}
        {place && fee !== null ? [t("checkout.deliveryPrice", { price: price(fee) }), arrives].filter(Boolean).join(" · ") : null}
      </p>
    </div>
  );
}

// The delivery line of the sum. fee is null until a place is chosen.
export function DeliveryLine({ terms, fee }: { terms: Terms; fee: number | null }) {
  const t = useTranslations("storefront");
  const { price, arrives } = useDeliveryWords(terms);
  const { freeFrom } = terms.shipping;

  return (
    <div>
      <dt>
        {t("cart.delivery")}
        {arrives && !placesOf(terms) ? <span className="s-note">{arrives}</span> : null}
        {freeFrom !== null && fee !== 0 ? <span className="s-note">{t("checkout.freeFrom", { price: price(freeFrom) })}</span> : null}
      </dt>
      <dd>{fee === null ? t("checkout.choosePlace") : price(fee)}</dd>
    </div>
  );
}
