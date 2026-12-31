"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  createStoreSchema,
  storeCurrencies,
  storeLocales,
  type StoreCategory,
  type StoreCurrency,
  type StoreLocale,
  type StoreStyle,
} from "@/features/stores/types";
import { stylesFor } from "@/features/stores/niches";
import { useRouter } from "@/shared/i18n/navigation";
import { sendRequest, type ErrorCode } from "../request";
import { CategoryPicker } from "./category-picker";
import { ErrorMessage } from "./error-message";
import { FormField } from "./form-field";
import { chipClass, primaryButton, quietButton, shopInput } from "./styles";
import { StylePicker } from "./style-picker";

type NewStore = {
  name: string;
  category: StoreCategory | null;
  whatsapp: string;
  locale: StoreLocale;
  currency: StoreCurrency;
  style: StoreStyle;
};

type StepOneField = "name" | "category" | "whatsapp";

function invalidFields(draft: NewStore): StepOneField[] {
  return (["name", "category", "whatsapp"] as const).filter(
    (field) => !createStoreSchema.shape[field].safeParse(draft[field]).success,
  );
}

export function CreateStoreForm() {
  const t = useTranslations("shop.create");
  const common = useTranslations("shop");
  const router = useRouter();
  const uiLocale = useLocale();
  const [draft, setDraft] = useState<NewStore>({
    name: "",
    category: null,
    whatsapp: "",
    locale: uiLocale === "ar" ? "ar" : "en",
    currency: "EGP",
    style: stylesFor("other")[0],
  });
  const [step, setStep] = useState<1 | 2>(1);
  const [invalid, setInvalid] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ErrorCode | null>(null);

  function set<Key extends keyof NewStore>(key: Key, value: NewStore[Key]): void {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function pickCategory(category: StoreCategory): void {
    setDraft((current) => ({ ...current, category, style: stylesFor(category)[0] }));
  }

  function fieldError(field: StepOneField): string | undefined {
    return invalid.includes(field) ? common(`fieldErrors.${field}`) : undefined;
  }

  async function createStore(): Promise<void> {
    setBusy(true);
    setError(null);
    const result = await sendRequest("/api/store", "POST", draft);

    if (result.ok || result.code === "store_exists") {
      router.push("/shop");
      router.refresh();
      return;
    }

    setBusy(false);
    setError(result.code);
    setInvalid(result.fields);

    if (result.fields.some((field) => field === "name" || field === "category" || field === "whatsapp")) {
      setStep(1);
    }
  }

  function handleSubmit(event: FormEvent): void {
    event.preventDefault();

    if (step === 2) {
      void createStore();
      return;
    }

    const fields = invalidFields(draft);
    setInvalid(fields);

    if (fields.length === 0) {
      setStep(2);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <p className="text-[15px] text-muted">{t("step", { step })}</p>
        <div aria-hidden className="mt-2 grid grid-cols-2 gap-2">
          <span className="h-1.5 rounded-full bg-accent" />
          <span className={`h-1.5 rounded-full ${step === 2 ? "bg-accent" : "bg-white/10"}`} />
        </div>
      </div>

      {step === 1 ? (
        <>
          <FormField label={t("name")} error={fieldError("name")}>
            <input
              className={shopInput}
              dir="auto"
              value={draft.name}
              maxLength={60}
              placeholder={t("namePlaceholder")}
              onChange={(event) => set("name", event.target.value)}
            />
          </FormField>
          <FormField group label={t("category")} error={fieldError("category")}>
            <CategoryPicker value={draft.category} onChange={pickCategory} />
          </FormField>
          <FormField label={t("whatsapp")} hint={t("whatsappHint")} error={fieldError("whatsapp")}>
            <input
              className={shopInput}
              type="tel"
              dir="ltr"
              value={draft.whatsapp}
              placeholder="01012345678"
              onChange={(event) => set("whatsapp", event.target.value)}
            />
          </FormField>
          <FormField group label={t("language")}>
            <div className="flex flex-wrap gap-2">
              {storeLocales.map((locale) => (
                <button
                  key={locale}
                  type="button"
                  aria-pressed={draft.locale === locale}
                  onClick={() => set("locale", locale)}
                  className={chipClass(draft.locale === locale)}
                >
                  {t(`languages.${locale}`)}
                </button>
              ))}
            </div>
          </FormField>
          <FormField group label={t("currency")}>
            <div className="flex flex-wrap gap-2">
              {storeCurrencies.map((currency) => (
                <button
                  key={currency}
                  type="button"
                  aria-pressed={draft.currency === currency}
                  onClick={() => set("currency", currency)}
                  className={chipClass(draft.currency === currency)}
                >
                  {common(`currencies.${currency}`)}
                </button>
              ))}
            </div>
          </FormField>
        </>
      ) : (
        <FormField group label={t("pickStyle")}>
          <StylePicker value={draft.style} category={draft.category ?? "other"} storeName={draft.name} onChange={(style) => set("style", style)} />
        </FormField>
      )}

      <ErrorMessage code={error} />

      <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
        {step === 1 ? t("next") : busy ? t("creating") : t("create")}
      </button>
      {step === 2 ? (
        <button type="button" disabled={busy} onClick={() => setStep(1)} className={`${quietButton} w-full`}>
          {common("common.back")}
        </button>
      ) : null}
    </form>
  );
}
