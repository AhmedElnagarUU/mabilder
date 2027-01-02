"use client";

import { useTranslations } from "next-intl";
import { FormField } from "./form-field";
import type { SectionProps } from "./look-settings";
import { shopInput } from "./styles";

export function DetailSettings({ draft, set, fieldError }: SectionProps) {
  const t = useTranslations("shop.settings");

  return (
    <>
      <FormField label={t("name")} error={fieldError("name")}>
        <input className={shopInput} dir="auto" maxLength={60} value={draft.name} onChange={(event) => set("name", event.target.value)} />
      </FormField>
      <FormField label={t("whatsapp")} error={fieldError("whatsapp")}>
        <input className={shopInput} type="tel" dir="ltr" value={draft.whatsapp} onChange={(event) => set("whatsapp", event.target.value)} />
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
