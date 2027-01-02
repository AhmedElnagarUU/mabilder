"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { TextField } from "@/features/designs/components/customize/fields";
import { FormField } from "@/features/shop/components/form-field";
import { chipClass, primaryButton, quietButton } from "@/features/shop/components/styles";
import type { StoreLocale } from "@/features/stores/types";
import { useRouter } from "@/shared/i18n/navigation";
import type { LandingPage, PageTemplate } from "../types";
import { LanguagePicker } from "./language-picker";
import type { MessagesByLocale } from "./page-canvas";
import { PageError } from "./page-error";
import { sendPageRequest, type PageErrorCode } from "./page-request";
import type { ProductChoice, StoreProducts } from "./product-choice";
import { ProductPicker } from "./product-picker";
import { TemplateGallery } from "./template-gallery";

const MAX_NAME = 60;

type Source = "store" | "new";

function DetailsStep({ template, store, onBack }: { template: PageTemplate; store: StoreProducts; onBack: () => void }) {
  const t = useTranslations("shop.pages.create");
  const common = useTranslations("shop.common");
  const router = useRouter();
  const hasProducts = store !== null && store.products.length > 0;
  const [source, setSource] = useState<Source>(hasProducts ? "store" : "new");
  const [product, setProduct] = useState<ProductChoice | null>(null);
  const [name, setName] = useState("");
  const [locale, setLocale] = useState<StoreLocale>(useLocale() === "ar" ? "ar" : "en");
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<PageErrorCode | null>(null);
  const nameMissing = name.trim().length < 2;
  const productMissing = source === "store" && !product;

  function choose(next: ProductChoice): void {
    // A name the seller wrote stays; a name that came from another product follows.
    if (!name.trim() || name === product?.name.slice(0, MAX_NAME)) {
      setName(next.name.slice(0, MAX_NAME));
    }

    setProduct(next);
  }

  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setChecked(true);

    if (nameMissing || productMissing) {
      return;
    }

    setBusy(true);
    setError(null);
    // One piece in stock is where a new product of the store starts too.
    const sold = source === "store" ? { productId: product?.id } : { product: { name: name.trim(), stock: 1 } };
    const result = await sendPageRequest<{ page: LandingPage }>("/api/pages", "POST", { template, name: name.trim(), locale, ...sold });

    if (result.ok) {
      router.push(`/shop/pages/${result.data.page.id}`);
      router.refresh();
      return;
    }

    setBusy(false);
    setError(result.code);
  }

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="max-w-xl space-y-6">
      {hasProducts ? (
        <FormField group label={t("whichProduct")} error={checked && productMissing ? t("productMissing") : undefined}>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {(["store", "new"] as const).map((option) => (
                <button key={option} type="button" aria-pressed={source === option} onClick={() => setSource(option)} className={chipClass(source === option)}>
                  {t(`source.${option}`)}
                </button>
              ))}
            </div>
            <p className="text-[15px] text-muted">{t(`sourceHint.${source}`)}</p>
            {source === "store" ? <ProductPicker store={store} selected={product?.id ?? null} onSelect={choose} /> : null}
          </div>
        </FormField>
      ) : null}
      <TextField
        label={t(source === "new" ? "productName" : "pageName")}
        hint={t(source === "new" ? "productNameHint" : "pageNameHint")}
        max={MAX_NAME}
        value={name}
        error={checked && nameMissing ? t("nameMissing") : undefined}
        onChange={setName}
      />
      <LanguagePicker hint={t("languageHint")} value={locale} onChange={setLocale} />
      <PageError code={error} />
      <div className="space-y-2">
        <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
          {t(busy ? "creating" : "create")}
        </button>
        <button type="button" disabled={busy} onClick={onBack} className={`${quietButton} w-full`}>
          {common("back")}
        </button>
      </div>
    </form>
  );
}

export function CreatePageForm({ initialTemplate, store, messages }: { initialTemplate: PageTemplate | null; store: StoreProducts; messages: MessagesByLocale }) {
  const t = useTranslations("shop.pages");
  const [template, setTemplate] = useState(initialTemplate);
  const step = template ? 2 : 1;

  function go(next: PageTemplate | null): void {
    setTemplate(next);
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="space-y-5">
      <div className="max-w-xl">
        <p role="status" className="text-[15px] text-muted">
          {t("create.step", { step })}
          {template ? ` · ${t(`templates.names.${template}`)}` : ""}
        </p>
        <div aria-hidden className="mt-2 grid grid-cols-2 gap-2">
          <span className="h-1.5 rounded-full bg-accent" />
          <span className={`h-1.5 rounded-full ${step === 2 ? "bg-accent" : "bg-white/10"}`} />
        </div>
      </div>
      <h2 className="text-lg font-medium text-ink">{t(template ? "create.chooseProduct" : "create.chooseTemplate")}</h2>
      {template ? <DetailsStep template={template} store={store} onBack={() => go(null)} /> : <TemplateGallery messages={messages} onUse={go} />}
    </div>
  );
}
