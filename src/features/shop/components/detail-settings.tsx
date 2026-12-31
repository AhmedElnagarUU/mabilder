"use client";

import { useTranslations } from "next-intl";
import type { StoreCurrency } from "@/features/stores/types";
import { CategoryPicker } from "./category-picker";
import { FormField } from "./form-field";
import type { SectionProps } from "./look-settings";
import { shopInput } from "./styles";

export function DetailSettings({ draft, set, fieldError, currency }: SectionProps & { currency: StoreCurrency }) {
  const t = useTranslations("shop.settings");
  const currencies = useTranslations("shop.currencies");

  return (
    <>
      <FormField label={t("name")} error={fieldError("name")}>
        <input className={shopInput} dir="auto" maxLength={60} value={draft.name} onChange={(event) => set("name", event.target.value)} />
      </FormField>
      <FormField group label={t("category")} error={fieldError("category")}>
        <CategoryPicker value={draft.category} onChange={(category) => set("category", category)} />
      </FormField>
      <FormField label={t("whatsapp")} error={fieldError("whatsapp")}>
        <input className={shopInput} type="tel" dir="ltr" value={draft.whatsapp} onChange={(event) => set("whatsapp", event.target.value)} />
      </FormField>
      <FormField label={t("deliveryFee", { currency: currencies(currency) })} hint={t("deliveryFeeHint")} error={fieldError("deliveryFee")}>
        <input className={shopInput} dir="ltr" inputMode="decimal" value={draft.deliveryFee} onChange={(event) => set("deliveryFee", event.target.value)} />
      </FormField>
      <FormField label={t("address")} hint={t("addressHint")} error={fieldError("slug")}>
        <input
          className={shopInput}
          dir="ltr"
          maxLength={40}
          autoCapitalize="none"
          value={draft.slug}
          onChange={(event) => set("slug", event.target.value.toLowerCase())}
        />
      </FormField>
    </>
  );
}
