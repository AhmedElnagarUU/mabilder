"use client";

import { useLocale, useTranslations } from "next-intl";
import { FormField } from "@/features/shop/components/form-field";
import { NumberInput } from "@/features/shop/components/number-input";
import { chipClass, secondaryButton, shopInput } from "@/features/shop/components/styles";
import { Toggle } from "@/features/shop/components/toggle";
import { generalPath, shippingPath } from "@/features/shop/store-path";
import { formatMoney } from "@/features/stores/money";
import { deliverySummary } from "@/features/stores/shipping";
import { storeCurrencies } from "@/features/stores/types";
import { Link } from "@/shared/i18n/navigation";
import type { LandingPage } from "../types";
import { Spot } from "./group-panel";
import type { GroupProps } from "./group-props";

function StoreSettings({ page }: { page: LandingPage }) {
  const t = useTranslations("shop.pages.order");
  const common = useTranslations("shop");
  const locale = useLocale() === "ar" ? "ar" : "en";
  const info = useTranslations("storefront.info");
  const delivery = deliverySummary(page);
  const rows = [
    [t("currency"), common(`currencies.${page.currency}`)],
    [t("whatsapp"), <bdi key="phone" dir="ltr">{page.whatsapp}</bdi>],
    [t("delivery"), "fee" in delivery ? info(delivery.text, { fee: formatMoney(delivery.fee, page.currency, locale) }) : info(delivery.text)],
  ];

  return (
    <>
      <dl className="space-y-2">
        {rows.map(([label, value], index) => (
          <div key={index} className="flex justify-between gap-3 text-base">
            <dt className="text-muted">{label}</dt>
            <dd className="text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-[15px] text-muted">{t("fromStore")}</p>
      <Link href={generalPath} className={`${secondaryButton} w-full`}>
        {t("editInStore")}
      </Link>
      <Link href={shippingPath} className={`${secondaryButton} w-full`}>
        {t("editShipping")}
      </Link>
    </>
  );
}

function OwnSettings({ draft, change, errorOf }: GroupProps) {
  const t = useTranslations("shop.pages.order");
  const common = useTranslations("shop");

  return (
    <>
      <FormField group label={t("currency")}>
        <div className="flex flex-wrap gap-2">
          {storeCurrencies.map((currency) => (
            <button
              key={currency}
              type="button"
              aria-pressed={draft.currency === currency}
              onClick={() => change((current) => ({ ...current, currency }))}
              className={chipClass(draft.currency === currency)}
            >
              {common(`currencies.${currency}`)}
            </button>
          ))}
        </div>
      </FormField>
      <Spot field="whatsapp">
        <FormField label={t("whatsapp")} hint={t("whatsappHint")} error={errorOf("whatsapp")}>
          <input
            className={shopInput}
            type="tel"
            dir="ltr"
            placeholder="01012345678"
            value={draft.whatsapp}
            onChange={(event) => change((current) => ({ ...current, whatsapp: event.target.value }))}
          />
        </FormField>
      </Spot>
      <Spot field="deliveryFee">
        <FormField
          label={common("settings.deliveryFee", { currency: common(`currencies.${draft.currency}`) })}
          hint={common("settings.deliveryFeeHint")}
          error={errorOf("deliveryFee")}
        >
          <NumberInput inputMode="decimal" value={draft.deliveryFee} onChange={(deliveryFee) => change((current) => ({ ...current, deliveryFee }))} />
        </FormField>
      </Spot>
    </>
  );
}

export function OrderGroup(props: GroupProps) {
  const t = useTranslations("shop.pages.order");
  const { page, draft, change } = props;

  return (
    <>
      {page.linked ? <StoreSettings page={page} /> : <OwnSettings {...props} />}
      <Toggle
        label={t("showWhatsapp")}
        hint={t("showWhatsappHint")}
        checked={draft.showWhatsapp}
        onChange={(showWhatsapp) => change((current) => ({ ...current, showWhatsapp }))}
      />
    </>
  );
}
