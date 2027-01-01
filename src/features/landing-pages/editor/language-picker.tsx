"use client";

import { useTranslations } from "next-intl";
import { FormField } from "@/features/shop/components/form-field";
import { chipClass } from "@/features/shop/components/styles";
import { storeLocales, type StoreLocale } from "@/features/stores/types";

export function LanguagePicker({ value, hint, onChange }: { value: StoreLocale; hint?: string; onChange: (locale: StoreLocale) => void }) {
  const t = useTranslations("shop.pages");
  const names = useTranslations("shop.create.languages");

  return (
    <FormField group label={t("language")} hint={hint}>
      <div className="flex flex-wrap gap-2">
        {storeLocales.map((locale) => (
          <button key={locale} type="button" aria-pressed={value === locale} onClick={() => onChange(locale)} className={chipClass(value === locale)}>
            {names(locale)}
          </button>
        ))}
      </div>
    </FormField>
  );
}
