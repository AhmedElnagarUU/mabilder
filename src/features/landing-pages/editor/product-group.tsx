"use client";

import { useLocale, useTranslations } from "next-intl";
import { TextField } from "@/features/designs/components/customize/fields";
import { FormField } from "@/features/shop/components/form-field";
import { NumberInput } from "@/features/shop/components/number-input";
import { ProductPhotos } from "@/features/shop/components/product-photos";
import { SizePicker } from "@/features/shop/components/size-picker";
import { secondaryButton, shopInput } from "@/features/shop/components/styles";
import { formatMoney } from "@/features/stores/money";
import { Link } from "@/shared/i18n/navigation";
import type { LandingPage } from "../types";
import { Spot } from "./group-panel";
import type { GroupProps } from "./group-props";
import type { ProductText } from "./page-draft";

// The store's product is changed in the store, where every page that uses it follows.
function StoreProduct({ page }: { page: LandingPage }) {
  const t = useTranslations("shop.pages.product");
  const locale = useLocale() === "ar" ? "ar" : "en";
  const { name, photos, price, stock } = page.product;

  if (page.missing.includes("product_gone")) {
    return <p role="alert" className="text-[15px] text-danger">{t("gone")}</p>;
  }

  return (
    <>
      <div className="flex items-center gap-3">
        {photos[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photos[0]} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
        ) : null}
        <div className="min-w-0">
          <p dir="auto" className="text-base font-medium break-words text-ink">{name}</p>
          <p className="text-base text-soft">{formatMoney(price, page.currency, locale)}</p>
          <p className="text-[15px] text-muted">{stock > 0 ? t("inStock", { count: stock }) : t("soldOut")}</p>
        </div>
      </div>
      <p className="text-[15px] text-muted">{t("fromStore")}</p>
      <Link href={`/shop/products/${page.productId}`} className={`${secondaryButton} w-full`}>
        {t("editInStore")}
      </Link>
    </>
  );
}

function OwnProduct({ draft, busy, change, errorOf }: GroupProps) {
  const t = useTranslations("shop.pages.product");
  const form = useTranslations("shop.form");
  const currencies = useTranslations("shop.currencies");
  const { product } = draft;

  function patch(changes: Partial<ProductText>): void {
    change((current) => ({ ...current, product: { ...current.product, ...changes } }));
  }

  return (
    <>
      <Spot field="product.photos">
        <FormField group label={form("photos")} error={errorOf("product.photos")}>
          <ProductPhotos
            photos={product.photos}
            disabled={busy}
            onChange={(update) => change((current) => ({ ...current, product: { ...current.product, photos: update(current.product.photos) } }))}
          />
        </FormField>
      </Spot>
      <Spot field="product.name">
        <TextField label={form("name")} max={120} value={product.name} error={errorOf("product.name")} onChange={(name) => patch({ name })} />
      </Spot>
      <div className="grid grid-cols-2 gap-3">
        <Spot field="product.price">
          <FormField label={form("price", { currency: currencies(draft.currency) })} error={errorOf("product.price")}>
            <input className={shopInput} dir="ltr" inputMode="decimal" value={product.price} onChange={(event) => patch({ price: event.target.value })} />
          </FormField>
        </Spot>
        <Spot field="product.oldPrice">
          <FormField label={form("oldPrice")} hint={form("oldPriceHint")} error={errorOf("product.oldPrice")}>
            <input className={shopInput} dir="ltr" inputMode="decimal" value={product.oldPrice} onChange={(event) => patch({ oldPrice: event.target.value })} />
          </FormField>
        </Spot>
      </div>
      <Spot field="product.stock">
        <FormField label={form("stock")} hint={t("stockHint")} error={errorOf("product.stock")}>
          <NumberInput inputMode="numeric" value={product.stock} onChange={(stock) => patch({ stock })} />
        </FormField>
      </Spot>
      <Spot field="product.sizes">
        <FormField group label={form("sizes")} error={errorOf("product.sizes")}>
          <SizePicker sizes={product.sizes} onChange={(sizes) => patch({ sizes })} />
        </FormField>
      </Spot>
      <Spot field="product.description">
        <TextField label={form("description")} rows={4} max={3000} value={product.description} error={errorOf("product.description")} onChange={(description) => patch({ description })} />
      </Spot>
    </>
  );
}

export function ProductGroup(props: GroupProps) {
  return props.page.linked ? <StoreProduct page={props.page} /> : <OwnProduct {...props} />;
}
