"use client";

import { useTranslations } from "next-intl";
import { nichePhoto } from "@/features/stores/niches";
import type { StoreCategory } from "@/features/stores/types";
import { FormField } from "./form-field";
import { PhotoInput } from "./photo-input";
import { quietButton, shopInput } from "./styles";

// An empty coverUrl means the sample photo of the category.
export type LookTexts = { headline: string; tagline: string; coverUrl: string };

// The words and the photo of the first screen.
export function LookTextFields({
  values,
  category,
  set,
  fieldError = () => undefined,
}: {
  values: LookTexts;
  category: StoreCategory;
  set: (key: keyof LookTexts, value: string) => void;
  fieldError?: (field: keyof LookTexts) => string | undefined;
}) {
  const t = useTranslations("shop.settings");

  return (
    <>
      <FormField label={t("headline")} hint={t("headlineHint")} error={fieldError("headline")}>
        <input className={shopInput} dir="auto" maxLength={90} value={values.headline} onChange={(event) => set("headline", event.target.value)} />
      </FormField>
      <FormField label={t("tagline")} error={fieldError("tagline")}>
        <textarea className={`${shopInput} resize-y`} dir="auto" rows={3} maxLength={200} value={values.tagline} onChange={(event) => set("tagline", event.target.value)} />
      </FormField>

      <FormField group label={t("cover")} error={fieldError("coverUrl")}>
        {values.coverUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={values.coverUrl} alt="" className="aspect-video w-full rounded-xl object-cover" />
            <button type="button" onClick={() => set("coverUrl", "")} className={`${quietButton} mt-2 w-full`}>
              {t("removeCover")}
            </button>
          </>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={nichePhoto(category)} alt="" className="mb-2 aspect-video w-full rounded-xl object-cover" />
            <p className="mb-2 text-[15px] text-muted">{t("sampleCover")}</p>
            <PhotoInput maxFiles={1} disabled={false} onAdd={(url) => set("coverUrl", url)} />
          </>
        )}
      </FormField>
    </>
  );
}
