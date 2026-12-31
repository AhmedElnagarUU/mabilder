"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { storeUrl } from "@/features/stores/store-url";
import type { Store } from "@/features/stores/types";
import { readSeoDraft, toSeoDraft, type SeoDraft } from "../marketing-draft";
import { useStoreSave } from "../use-store-save";
import { FormField } from "./form-field";
import { PhotoInput } from "./photo-input";
import { SaveStatusBar } from "./save-status-bar";
import { SearchPreview } from "./search-preview";
import { panel, quietButton, shopInput } from "./styles";

export function SeoForm({ store, fallbackDescription }: { store: Store; fallbackDescription: string }) {
  const t = useTranslations("shop.marketing");
  const { busy, done, error, fail, save, edited } = useStoreSave();
  const [saved, setSaved] = useState(store.seo);
  const [draft, setDraft] = useState(() => toSeoDraft(store.seo));
  const [invalid, setInvalid] = useState<(keyof SeoDraft)[]>([]);

  function set(key: keyof SeoDraft, value: string): void {
    edited();
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function fieldError(field: keyof SeoDraft): string | undefined {
    return invalid.includes(field) ? t(`errors.${field}`) : undefined;
  }

  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault();
    const read = readSeoDraft(saved, draft);
    setInvalid(read.ok ? [] : read.fields);

    if (!read.ok) {
      fail("invalid_request");
      return;
    }

    const updated = await save({ seo: read.changes });

    if (updated) {
      setSaved(updated.seo);
      setDraft(toSeoDraft(updated.seo));
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="space-y-5">
      <h2 className="text-lg font-medium text-ink">{t("search")}</h2>
      <p className="text-[15px] text-muted">{t("searchHint")}</p>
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
      <SaveStatusBar busy={busy} done={done} error={error} />
    </form>
  );
}
