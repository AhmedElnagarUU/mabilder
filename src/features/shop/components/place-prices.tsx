"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { governorates, type Governorate } from "@/features/stores/shipping";
import { countPlaces, withPriceEverywhere, type ShippingDraft } from "../shipping-draft";
import { NumberInput } from "./number-input";
import { panel, secondaryButton } from "./styles";

const SHOWN_FIRST = 8;

function PlaceRow({ name, draft, wrong, onChange }: { name: Governorate; draft: ShippingDraft; wrong: boolean; onChange: (draft: ShippingDraft) => void }) {
  const t = useTranslations("shop");
  const label = useTranslations("storefront.governorates")(name);
  const place = draft.places[name];
  const change = (changes: Partial<typeof place>) => onChange({ ...draft, places: { ...draft.places, [name]: { ...place, ...changes } } });

  return (
    <li className="py-2">
      <div className="flex min-h-12 items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={place.on}
          aria-label={label}
          onClick={() => change({ on: !place.on })}
          className={`flex h-8 w-14 shrink-0 rounded-full p-1 outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${place.on ? "justify-end bg-accent" : "justify-start bg-white/15"}`}
        >
          <span className="h-6 w-6 rounded-full bg-white shadow" />
        </button>
        <span className={`min-w-0 flex-1 text-base ${place.on ? "text-ink" : "text-muted"}`}>{label}</span>
        {place.on ? (
          <label className="flex w-32 shrink-0 items-center gap-2 text-[15px] text-muted">
            <span className="sr-only">{t("shipping.priceOf", { place: label })}</span>
            <NumberInput inputMode="decimal" value={place.price} onChange={(price) => change({ price })} />
            <span aria-hidden>{t("currencies.EGP")}</span>
          </label>
        ) : (
          <span className="text-[15px] text-muted">{t("shipping.off")}</span>
        )}
      </div>
      {wrong ? (
        <p role="alert" className="text-[15px] text-danger">
          {t("fieldErrors.deliveryFee")}
        </p>
      ) : null}
    </li>
  );
}

export function PlacePrices({ draft, invalid, onChange }: { draft: ShippingDraft; invalid: string[]; onChange: (draft: ShippingDraft) => void }) {
  const t = useTranslations("shop");
  const [all, setAll] = useState(false);
  const [price, setPrice] = useState(draft.deliveryFee);
  // A wrong price is never left out of sight.
  const isLong = all || governorates.slice(SHOWN_FIRST).some((name) => invalid.includes(name));

  return (
    <section className={`${panel} space-y-4`}>
      <div>
        <h2 className="text-lg font-medium text-ink">{t("shipping.places")}</h2>
        <p className="text-[15px] text-muted">{t("shipping.placesCount", { count: countPlaces(draft), all: governorates.length })}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-[15px] text-soft">
          {t("shipping.setAll")}
          <span className="w-24">
            <NumberInput inputMode="decimal" value={price} onChange={setPrice} />
          </span>
          <span aria-hidden>{t("currencies.EGP")}</span>
        </label>
        <button type="button" onClick={() => onChange(withPriceEverywhere(draft, price))} className={secondaryButton}>
          {t("shipping.apply")}
        </button>
      </div>
      {invalid.includes("places") ? (
        <p role="alert" className="text-[15px] text-danger">
          {t("shipping.noPlaces")}
        </p>
      ) : null}
      <ul className="lg:grid lg:grid-cols-2 lg:gap-x-10">
        {(isLong ? governorates : governorates.slice(0, SHOWN_FIRST)).map((name) => (
          <PlaceRow key={name} name={name} draft={draft} wrong={invalid.includes(name)} onChange={onChange} />
        ))}
      </ul>
      {isLong ? null : (
        <button type="button" onClick={() => setAll(true)} className={`${secondaryButton} w-full`}>
          {t("shipping.showAll", { all: governorates.length })}
        </button>
      )}
    </section>
  );
}
