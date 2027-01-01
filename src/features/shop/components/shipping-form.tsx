"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { deliveryTimes } from "@/features/stores/shipping";
import type { Store } from "@/features/stores/types";
import { readShippingDraft, toShippingDraft, type ShippingDraft } from "../shipping-draft";
import { useStoreSave } from "../use-store-save";
import { FormField } from "./form-field";
import { NumberInput } from "./number-input";
import { PlacePrices } from "./place-prices";
import { SaveStatusBar } from "./save-status-bar";
import { chipClass, panel } from "./styles";
import { Toggle } from "./toggle";

function Choice({ chosen, onChoose, children }: { chosen: boolean; onChoose: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={chosen} onClick={onChoose} className={chipClass(chosen)}>
      {children}
    </button>
  );
}

// Where the store delivers and what each place costs.
export function ShippingForm({ store }: { store: Pick<Store, "deliveryFee" | "shipping" | "currency"> }) {
  const t = useTranslations("shop");
  const { busy, done, error, fail, save, edited } = useStoreSave();
  const [draft, setDraft] = useState(() => toShippingDraft(store));
  const [invalid, setInvalid] = useState<string[]>([]);
  const currency = t(`currencies.${store.currency}`);

  function change(next: ShippingDraft): void {
    edited();
    setDraft(next);
  }

  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault();
    const read = readShippingDraft(draft, store.currency);
    setInvalid(read.ok ? [] : read.fields);

    if (!read.ok) {
      fail("invalid_request");
      return;
    }

    const updated = await save(read.changes);

    if (updated) {
      setDraft(toShippingDraft(updated));
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="space-y-4">
      <p className="text-[15px] text-muted">{t("shipping.subtitle")}</p>

      <section className={`${panel} space-y-4`}>
        <h2 className="text-lg font-medium text-ink">{t("shipping.price")}</h2>
        {/* The governorates are Egypt's. */}
        {store.currency === "EGP" ? (
          <div className="flex flex-wrap gap-2">
            <Choice chosen={!draft.byPlace} onChoose={() => change({ ...draft, byPlace: false })}>
              {t("shipping.same")}
            </Choice>
            <Choice chosen={draft.byPlace} onChoose={() => change({ ...draft, byPlace: true })}>
              {t("shipping.byPlace")}
            </Choice>
          </div>
        ) : null}
        {draft.byPlace ? null : (
          <FormField
            label={t("settings.deliveryFee", { currency })}
            hint={t("settings.deliveryFeeHint")}
            error={invalid.includes("deliveryFee") ? t("fieldErrors.deliveryFee") : undefined}
          >
            <NumberInput inputMode="decimal" value={draft.deliveryFee} onChange={(deliveryFee) => change({ ...draft, deliveryFee })} />
          </FormField>
        )}
      </section>

      {draft.byPlace ? <PlacePrices draft={draft} invalid={invalid} onChange={change} /> : null}

      <section className={`${panel} space-y-4`}>
        <Toggle label={t("shipping.free")} hint={t("shipping.freeHint")} checked={draft.isFree} onChange={(isFree) => change({ ...draft, isFree })} />
        {draft.isFree ? (
          <FormField label={t("shipping.freeFrom", { currency })} error={invalid.includes("freeFrom") ? t("fieldErrors.price") : undefined}>
            <NumberInput inputMode="decimal" value={draft.freeFrom} onChange={(freeFrom) => change({ ...draft, freeFrom })} />
          </FormField>
        ) : null}
      </section>

      <section className={`${panel} space-y-4`}>
        <div>
          <h2 className="text-lg font-medium text-ink">{t("shipping.time")}</h2>
          <p className="text-[15px] text-muted">{t("shipping.timeHint")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {deliveryTimes.map((days) => (
            <Choice key={days} chosen={draft.days === days} onChoose={() => change({ ...draft, days })}>
              {t("shipping.days", { days })}
            </Choice>
          ))}
          <Choice chosen={draft.days === null} onChoose={() => change({ ...draft, days: null })}>
            {t("shipping.noTime")}
          </Choice>
        </div>
      </section>

      <SaveStatusBar busy={busy} done={done} error={error} />
    </form>
  );
}
