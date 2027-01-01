"use client";

import { useTranslations } from "next-intl";
import { TextField } from "@/features/designs/components/customize/fields";
import { FormField } from "@/features/shop/components/form-field";
import { shopInput } from "@/features/shop/components/styles";
import { Spot } from "./group-panel";
import type { GroupProps } from "./group-props";
import { LanguagePicker } from "./language-picker";

export function AddressGroup({ page, draft, change, errorOf }: GroupProps) {
  const t = useTranslations("shop.pages.address");
  // Everything before the last part of the link stays as it is.
  const start = page.url.slice(0, page.url.lastIndexOf("/") + 1).replace(/^https?:\/\//, "");

  return (
    <>
      <Spot field="slug">
        <FormField label={t("slug")} hint={t(page.published ? "slugHintLive" : "slugHint")} error={errorOf("slug")}>
          <input
            className={shopInput}
            dir="ltr"
            maxLength={40}
            autoCapitalize="none"
            spellCheck={false}
            value={draft.slug}
            onChange={(event) => change((current) => ({ ...current, slug: event.target.value.toLowerCase() }))}
          />
        </FormField>
      </Spot>
      <p dir="ltr" className="text-[15px] break-all text-muted rtl:text-end">
        {start}
        <b className="font-medium text-ink">{draft.slug}</b>
      </p>
      <Spot field="name">
        <TextField
          label={t("name")}
          hint={t("nameHint")}
          max={60}
          value={draft.name}
          error={errorOf("name")}
          onChange={(name) => change((current) => ({ ...current, name }))}
        />
      </Spot>
      <LanguagePicker hint={t("languageHint")} value={draft.locale} onChange={(locale) => change((current) => ({ ...current, locale }))} />
    </>
  );
}
