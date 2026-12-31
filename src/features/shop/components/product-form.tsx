"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import type { Product } from "@/features/products/types";
import type { StoreCurrency } from "@/features/stores/types";
import { useRouter } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";
import { hiddenProduct, readProductDraft, toProductDraft, type ProductDraft } from "../product-draft";
import { sendRequest, type ApiResult, type ErrorCode } from "../request";
import { DeleteProductDialog } from "./delete-product-dialog";
import { ErrorMessage } from "./error-message";
import { FormField } from "./form-field";
import { NumberInput } from "./number-input";
import { ProductPhotos } from "./product-photos";
import { ProductSearchFields } from "./product-search-fields";
import { SaveBar } from "./save-bar";
import { SizePicker } from "./size-picker";
import { chipClass, primaryButton, shopInput } from "./styles";
import { Toggle } from "./toggle";

const detailFields = ["oldPrice", "sizes", "category", "description", "active"];

export function ProductForm({
  product,
  currency,
  categories,
}: {
  product: Product | null;
  currency: StoreCurrency;
  categories: string[];
}) {
  const t = useTranslations("shop.form");
  const common = useTranslations("shop");
  const router = useRouter();
  const [draft, setDraft] = useState(() => toProductDraft(product, currency));
  const [invalid, setInvalid] = useState<string[]>([]);
  const [error, setError] = useState<ErrorCode | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [stockTyped, setStockTyped] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  function set<Key extends keyof ProductDraft>(key: Key, value: ProductDraft[Key]): void {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function fieldError(field: keyof ProductDraft): string | undefined {
    return invalid.includes(field) ? common(`fieldErrors.${field}`) : undefined;
  }

  function showInvalid(fields: string[]): void {
    setInvalid(fields);

    if (fields.some((field) => detailFields.includes(field))) {
      setDetailsOpen(true);
    }

    if (fields.some((field) => field === "seoTitle" || field === "seoDescription")) {
      setSearchOpen(true);
    }
  }

  async function run(request: () => Promise<ApiResult<unknown>>): Promise<void> {
    setBusy(true);
    setError(null);
    const result = await request();

    if (result.ok) {
      router.push("/shop/products");
      router.refresh();
      return;
    }

    setBusy(false);
    setConfirming(false);
    setError(result.code);
    showInvalid(result.fields);
  }

  function handleSubmit(event: FormEvent): void {
    event.preventDefault();
    const read = readProductDraft(draft, currency);

    if (!read.ok) {
      setError("invalid_request");
      showInvalid(read.fields);
      return;
    }

    setInvalid([]);
    void run(() =>
      product
        ? sendRequest(`/api/products/${product.id}`, "PUT", { ...read.input, stockBefore: product.stock })
        : sendRequest("/api/products", "POST", read.input),
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <FormField group label={t("photos")} error={fieldError("photos")}>
        <ProductPhotos
          photos={draft.photos}
          disabled={busy}
          onChange={(update) => setDraft((current) => ({ ...current, photos: update(current.photos) }))}
        />
      </FormField>

      <FormField label={t("name")} error={fieldError("name")}>
        <input
          className={shopInput}
          dir="auto"
          maxLength={120}
          value={draft.name}
          onChange={(event) => set("name", event.target.value)}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label={t("price", { currency: common(`currencies.${currency}`) })} error={fieldError("price")}>
          <input
            className={shopInput}
            dir="ltr"
            inputMode="decimal"
            value={draft.price}
            onChange={(event) => set("price", event.target.value)}
          />
        </FormField>
        <FormField label={t("stock")} error={fieldError("stock")}>
          <NumberInput
            inputMode="numeric"
            value={draft.stock}
            suggested={!product && !stockTyped}
            onChange={(value) => {
              setStockTyped(true);
              set("stock", value);
            }}
          />
        </FormField>
      </div>

      <div className="rounded-panel border border-line">
        <button
          type="button"
          aria-expanded={detailsOpen}
          onClick={() => setDetailsOpen(!detailsOpen)}
          className="flex min-h-13 w-full items-center justify-between gap-3 px-4 text-base text-ink"
        >
          {t("moreDetails")}
          <span aria-hidden className="text-2xl text-muted">
            {detailsOpen ? "−" : "+"}
          </span>
        </button>
        {detailsOpen ? (
          <div className="space-y-5 p-4 pt-1">
            <FormField label={t("oldPrice")} hint={t("oldPriceHint")} error={fieldError("oldPrice")}>
              <input
                className={shopInput}
                dir="ltr"
                inputMode="decimal"
                value={draft.oldPrice}
                onChange={(event) => set("oldPrice", event.target.value)}
              />
            </FormField>
            <FormField group label={t("sizes")} error={fieldError("sizes")}>
              <SizePicker sizes={draft.sizes} onChange={(sizes) => set("sizes", sizes)} />
            </FormField>
            <FormField group label={t("category")} error={fieldError("category")}>
              <input
                className={shopInput}
                dir="auto"
                maxLength={40}
                value={draft.category}
                aria-label={t("category")}
                placeholder={t("categoryPlaceholder")}
                onChange={(event) => set("category", event.target.value)}
              />
              {categories.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={draft.category === category}
                      onClick={() => set("category", category)}
                      className={chipClass(draft.category === category)}
                    >
                      <bdi>{category}</bdi>
                    </button>
                  ))}
                </div>
              ) : null}
            </FormField>
            <FormField label={t("description")} error={fieldError("description")}>
              <textarea
                className={`${shopInput} resize-y`}
                dir="auto"
                rows={4}
                maxLength={3000}
                value={draft.description}
                onChange={(event) => set("description", event.target.value)}
              />
            </FormField>
            <Toggle
              label={t("visible")}
              hint={t("visibleHint")}
              checked={draft.active}
              onChange={(active) => set("active", active)}
            />
          </div>
        ) : null}
      </div>

      <ProductSearchFields
        open={searchOpen}
        onToggle={() => setSearchOpen(!searchOpen)}
        draft={draft}
        set={set}
        fieldError={fieldError}
      />

      {product ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirming(true)}
          className={buttonClass("danger", "lg", "w-full text-base!")}
        >
          {t("delete")}
        </button>
      ) : null}

      <SaveBar>
        <ErrorMessage code={error} />
        <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
          {busy ? common("common.saving") : t("save")}
        </button>
      </SaveBar>

      {confirming && product ? (
        <DeleteProductDialog
          busy={busy}
          canHide={product.active}
          onCancel={() => setConfirming(false)}
          onHide={() => void run(() => sendRequest(`/api/products/${product.id}`, "PUT", hiddenProduct(product)))}
          onDelete={() => void run(() => sendRequest(`/api/products/${product.id}`, "DELETE"))}
        />
      ) : null}
    </form>
  );
}
