"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { pixelNames, type PixelName } from "@/features/stores/marketing";
import { storeUrl } from "@/features/stores/store-url";
import type { Store } from "@/features/stores/types";
import { useRouter } from "@/shared/i18n/navigation";
import { readMarketingDraft, toMarketingDraft, type MarketingDraft, type MarketingField } from "../marketing-draft";
import { sendRequest, type ErrorCode } from "../request";
import { ErrorMessage } from "./error-message";
import { FormField } from "./form-field";
import { PhotoInput } from "./photo-input";
import { SaveBar } from "./save-bar";
import { SearchPreview } from "./search-preview";
import { panel, primaryButton, quietButton, shopInput } from "./styles";

const pixelExamples: Record<PixelName, string> = {
  meta: "123456789012345",
  tiktok: "C4ABCDEFGHIJ12345678",
  snapchat: "12ab34cd-12ab-34cd-56ef-1234567890ab",
  ga4: "G-ABC1234567",
  clarity: "abcde12345",
};

export function MarketingForm({ store, fallbackDescription }: { store: Store; fallbackDescription: string }) {
  const t = useTranslations("shop.marketing");
  const common = useTranslations("shop");
  const router = useRouter();
  const [saved, setSaved] = useState({ seo: store.seo, pixels: store.pixels });
  const [draft, setDraft] = useState(() => toMarketingDraft(store.seo, store.pixels));
  const [invalid, setInvalid] = useState<MarketingField[]>([]);
  const [error, setError] = useState<ErrorCode | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  function set(key: keyof MarketingDraft, value: string): void {
    setDone(false);
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function fieldError(field: MarketingField): string | undefined {
    return invalid.includes(field) ? t(`errors.${field}`) : undefined;
  }

  async function save(event: FormEvent): Promise<void> {
    event.preventDefault();
    const read = readMarketingDraft(saved, draft);

    if (!read.ok) {
      setInvalid(read.fields);
      setError("invalid_request");
      return;
    }

    setInvalid([]);
    setError(null);
    setBusy(true);
    const result = await sendRequest<{ store: Store }>("/api/store", "PATCH", read.changes);
    setBusy(false);

    if (!result.ok) {
      setError(result.code);
      return;
    }

    const { seo, pixels } = result.data.store;
    setSaved({ seo, pixels });
    setDraft(toMarketingDraft(seo, pixels));
    setDone(true);
    router.refresh();
  }

  return (
    <form onSubmit={(event) => void save(event)} noValidate className="space-y-6">
      <section className="space-y-5">
        <h2 className="text-lg font-medium text-ink">{t("search")}</h2>
        <SearchPreview
          url={storeUrl(store.slug)}
          title={draft.title.trim() || store.name}
          description={draft.description.trim() || store.tagline || fallbackDescription}
        />
        <FormField label={t("title")} hint={t("titleHint", { count: draft.title.length, max: 70 })} error={fieldError("title")}>
          <input className={shopInput} dir="auto" maxLength={70} value={draft.title} onChange={(event) => set("title", event.target.value)} />
        </FormField>
        <FormField
          label={t("description")}
          hint={t("descriptionHint", { count: draft.description.length, max: 170 })}
          error={fieldError("description")}
        >
          <textarea
            className={`${shopInput} resize-y`}
            dir="auto"
            rows={3}
            maxLength={170}
            value={draft.description}
            onChange={(event) => set("description", event.target.value)}
          />
        </FormField>
        <FormField group label={t("shareImage")} hint={t("shareImageHint")} error={fieldError("shareImageUrl")}>
          {draft.shareImageUrl ? (
            <div className={`${panel} mb-3 space-y-2`}>
              {/* The address is the seller's own photo, so there is nothing for next/image to know in advance. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={draft.shareImageUrl} alt="" className="max-h-48 w-full rounded-card object-cover" />
              <button type="button" className={quietButton} onClick={() => set("shareImageUrl", "")}>
                {t("removeImage")}
              </button>
            </div>
          ) : null}
          <PhotoInput maxFiles={1} disabled={busy} onAdd={(url) => set("shareImageUrl", url)} />
        </FormField>
        <FormField label={t("verification")} hint={t("verificationHint")} error={fieldError("googleVerification")}>
          <input
            className={shopInput}
            dir="ltr"
            autoCapitalize="none"
            value={draft.googleVerification}
            onChange={(event) => set("googleVerification", event.target.value)}
          />
        </FormField>
      </section>

      <section className="space-y-5">
        <h2 className="border-t border-line-soft pt-5 text-lg font-medium text-ink">{t("ads")}</h2>
        <p className="text-[15px] text-muted">{t("adsHint")}</p>
        {pixelNames.map((name) => (
          <FormField
            key={name}
            label={t(`pixels.${name}.label`)}
            // Isolated, so that an id keeps its order inside Arabic text.
            hint={t(`pixels.${name}.hint`, { example: `\u2066${pixelExamples[name]}\u2069` })}
            error={fieldError(name)}
          >
            <input
              className={shopInput}
              dir="ltr"
              autoCapitalize="none"
              spellCheck={false}
              value={draft[name]}
              onChange={(event) => set(name, event.target.value)}
            />
          </FormField>
        ))}
      </section>

      <SaveBar>
        <ErrorMessage code={error} />
        <p aria-live="polite" className="text-center text-[15px] text-ok empty:hidden">
          {done ? common("common.saved") : ""}
        </p>
        <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
          {busy ? common("common.saving") : common("common.save")}
        </button>
      </SaveBar>
    </form>
  );
}
