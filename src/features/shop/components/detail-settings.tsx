"use client";

import { useTranslations } from "next-intl";
import type { StoreCurrency } from "@/features/stores/types";
import { CategoryPicker } from "./category-picker";
import { FormField } from "./form-field";
import { NumberInput } from "./number-input";
import type { SectionProps } from "./look-settings";
import { shopInput } from "./styles";

export function DetailSettings({ draft, set, fieldError, currency }: SectionProps & { currency: StoreCurrency }) {
  const t = useTranslations("shop.settings");
  const currencies = useTranslations("shop.currencies");
  const categories = useTranslations("shop.categories");

  return (
    <>
      <FormField label={t("name")} error={fieldError("name")}>
        <input className={shopInput} dir="auto" maxLength={60} value={draft.name} onChange={(event) => set("name", event.target.value)} />
      </FormField>
      <FormField group label={t("category")} error={fieldError("category")}>
        <details>
          <summary className="flex min-h-12 cursor-pointer items-center justify-between rounded-xl border border-line bg-white/[0.03] px-4 text-soft">
            {categories(draft.category)}
            <span className="text-accent">{t("changeCategory")}</span>
          </summary>
          <div className="mt-3">
            <CategoryPicker value={draft.category} onChange={(category) => set("category", category)} />
          </div>
        </details>
      </FormField>
      <FormField label={t("whatsapp")} error={fieldError("whatsapp")}>
        <input className={shopInput} type="tel" dir="ltr" value={draft.whatsapp} onChange={(event) => set("whatsapp", event.target.value)} />
      </FormField>
      <FormField label={t("deliveryFee", { currency: currencies(currency) })} hint={t("deliveryFeeHint")} error={fieldError("deliveryFee")}>
        <NumberInput inputMode="decimal" value={draft.deliveryFee} onChange={(value) => set("deliveryFee", value)} />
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
