"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { FormField } from "@/features/shop/components/form-field";
import { PhotoInput } from "@/features/shop/components/photo-input";
import { SaveStatusBar } from "@/features/shop/components/save-status-bar";
import { SearchPreview } from "@/features/shop/components/search-preview";
import { panel, quietButton, shopInput } from "@/features/shop/components/styles";
import { Toggle } from "@/features/shop/components/toggle";
import { categoriesPath } from "@/features/shop/store-path";
import { useSave } from "@/features/shop/use-save";
import { buttonClass } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { readCategoryDraft, toCategoryDraft, type CategoryDraft } from "../category-draft";
import { slugOf } from "@/shared/slug";
import type { Category } from "../types";
import { ProductChoice, type ChoosableProduct } from "./product-choice";

type Props = { category: Category | null; products: ChoosableProduct[]; store: { name: string; url: string } };

export function CategoryForm({ category, products, store }: Props) {
  const t = useTranslations("shop.categoriesPage");
  const common = useTranslations("shop");
  const { busy, done, error, fail, send, edited } = useSave();
  const [draft, setDraft] = useState(() => toCategoryDraft(category));
  const [chosen, setChosen] = useState(() => products.filter((product) => category && product.category === category.name).map(({ id }) => id));
  const [choosing, setChoosing] = useState(false);
  const [invalid, setInvalid] = useState<string[]>([]);
  const [asking, setAsking] = useState(false);
  const photo = draft.photoUrl || products.find(({ id }) => chosen.includes(id))?.photo;

  function set<Key extends keyof CategoryDraft>(key: Key, value: CategoryDraft[Key]): void {
    edited();
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function fieldError(field: keyof CategoryDraft): string | undefined {
    return invalid.includes(field) ? t(`errors.${field === "hidden" ? "name" : field}`) : undefined;
  }

  function submit(event: FormEvent): void {
    event.preventDefault();
    const read = readCategoryDraft(draft);
    setInvalid(read.ok ? [] : read.fields);

    if (!read.ok) {
      fail("invalid_request");
      return;
    }

    const body = { ...read.input, productIds: chosen };
    void (category ? send(`/api/categories/${category.id}`, "PATCH", body, categoriesPath) : send("/api/categories", "POST", body, categoriesPath));
  }

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-8">
      <div className="space-y-5">
        <FormField group label={t("photo")} hint={draft.photoUrl ? undefined : t("photoHint")} error={fieldError("photoUrl")}>
          {photo ? (
            <div className="mb-3 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt="" className="h-28 w-28 rounded-xl object-cover" />
              {draft.photoUrl ? (
                <button type="button" className={quietButton} onClick={() => set("photoUrl", "")}>
                  {t("removePhoto")}
                </button>
              ) : null}
            </div>
          ) : null}
          <PhotoInput maxFiles={1} disabled={busy} onAdd={(url) => set("photoUrl", url)} />
        </FormField>
        <FormField label={t("name")} error={fieldError("name")}>
          <input className={shopInput} dir="auto" maxLength={40} value={draft.name} placeholder={t("namePlaceholder")} onChange={(event) => set("name", event.target.value)} />
        </FormField>
        <FormField label={t("description")} hint={t("descriptionHint")} error={fieldError("description")}>
          <textarea className={`${shopInput} resize-y`} dir="auto" rows={4} maxLength={600} value={draft.description} onChange={(event) => set("description", event.target.value)} />
        </FormField>
        <div className={panel}>
          <Toggle label={t("visible")} hint={t("visibleHint")} checked={!draft.hidden} onChange={(visible) => set("hidden", !visible)} />
        </div>
      </div>
      <div className="space-y-5">
        <FormField label={t("seoTitle")} hint={t("seoTitleHint", { count: draft.seoTitle.length, max: 70 })} error={fieldError("seoTitle")}>
          <input className={shopInput} dir="auto" maxLength={70} value={draft.seoTitle} onChange={(event) => set("seoTitle", event.target.value)} />
        </FormField>
        <FormField label={t("seoDescription")} hint={t("seoDescriptionHint", { count: draft.seoDescription.length, max: 170 })} error={fieldError("seoDescription")}>
          <textarea className={`${shopInput} resize-y`} dir="auto" rows={3} maxLength={170} value={draft.seoDescription} onChange={(event) => set("seoDescription", event.target.value)} />
        </FormField>
        <FormField group label={t("googleShows")}>
          <SearchPreview
            url={`${store.url}/c/${category?.slug ?? slugOf(draft.name)}`}
            title={draft.seoTitle.trim() || `${draft.name.trim() || t("name")} · ${store.name}`}
            description={draft.seoDescription.trim() || draft.description.trim() || t("descriptionHint")}
          />
        </FormField>
        {products.length > 0 ? (
          <div className={`${panel} space-y-3`}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-base text-ink">{t("count", { count: chosen.length })}</p>
              <button type="button" aria-expanded={choosing} onClick={() => setChoosing(!choosing)} className={`${quietButton} text-accent!`}>
                {t(choosing ? "closeProducts" : "chooseProducts")}
              </button>
            </div>
            {choosing ? (
              <ProductChoice
                products={products}
                name={category?.name ?? ""}
                chosen={chosen}
                onChange={(ids) => {
                  edited();
                  setChosen(ids);
                }}
              />
            ) : null}
          </div>
        ) : null}
        <SaveStatusBar busy={busy} done={done} error={error} />
        {category ? (
          <button type="button" disabled={busy} onClick={() => setAsking(true)} className={buttonClass("danger", "lg", "w-full text-base!")}>
            {t("delete")}
          </button>
        ) : null}
      </div>
      {asking && category ? (
        <ConfirmDialog
          danger
          busy={busy}
          title={t("deleteTitle", { name: category.name })}
          description={t("deleteBody")}
          confirmLabel={t("delete")}
          cancelLabel={common("common.cancel")}
          onCancel={() => setAsking(false)}
          onConfirm={() => void send(`/api/categories/${category.id}`, "DELETE", undefined, categoriesPath).then((gone) => (gone ? undefined : setAsking(false)))}
        />
      ) : null}
    </form>
  );
}
