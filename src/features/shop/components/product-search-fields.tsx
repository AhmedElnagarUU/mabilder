"use client";

import { useTranslations } from "next-intl";
import type { ProductDraft } from "../product-draft";
import { FormField } from "./form-field";
import { shopInput } from "./styles";

export function ProductSearchFields({
  open,
  onToggle,
  draft,
  set,
  fieldError,
}: {
  open: boolean;
  onToggle: () => void;
  draft: ProductDraft;
  set: (key: "seoTitle" | "seoDescription", value: string) => void;
  fieldError: (field: "seoTitle" | "seoDescription") => string | undefined;
}) {
  const t = useTranslations("shop.form");

  return (
    <div className="rounded-panel border border-line">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex min-h-13 w-full items-center justify-between gap-3 px-4 text-base text-ink"
      >
        {t("searchEngines")}
        <span aria-hidden className="text-2xl text-muted">
          {open ? "−" : "+"}
        </span>
      </button>
      {open ? (
        <div className="space-y-5 p-4 pt-1">
          <FormField label={t("seoTitle")} hint={t("seoTitleHint", { count: draft.seoTitle.length, max: 70 })} error={fieldError("seoTitle")}>
            <input
              className={shopInput}
              dir="auto"
              maxLength={70}
              value={draft.seoTitle}
              onChange={(event) => set("seoTitle", event.target.value)}
            />
          </FormField>
          <FormField
            label={t("seoDescription")}
            hint={t("seoDescriptionHint", { count: draft.seoDescription.length, max: 170 })}
            error={fieldError("seoDescription")}
          >
            <textarea
              className={`${shopInput} resize-y`}
              dir="auto"
              rows={3}
              maxLength={170}
              value={draft.seoDescription}
              onChange={(event) => set("seoDescription", event.target.value)}
            />
          </FormField>
        </div>
      ) : null}
    </div>
  );
}
