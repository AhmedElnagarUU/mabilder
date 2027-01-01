"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { shopInput } from "@/features/shop/components/styles";
import { formatMoney } from "@/features/stores/money";
import { Icon } from "@/shared/ui/icon";
import type { ProductChoice, StoreProducts } from "./product-choice";

export function ProductPicker({
  store, selected, onSelect,
}: {
  store: NonNullable<StoreProducts>;
  selected: string | null;
  onSelect: (product: ProductChoice) => void;
}) {
  const t = useTranslations("shop.pages.picker");
  const locale = useLocale() === "ar" ? "ar" : "en";
  const [search, setSearch] = useState("");
  const words = search.trim().toLowerCase();
  const found = store.products.filter((product) => product.name.toLowerCase().includes(words));

  return (
    <div className="space-y-3">
      <input
        type="search"
        dir="auto"
        className={shopInput}
        value={search}
        placeholder={t("search")}
        aria-label={t("search")}
        onChange={(event) => setSearch(event.target.value)}
        // Enter would send the form around it.
        onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
      />
      {found.length === 0 ? <p role="status" className="text-[15px] text-muted">{t("nothing")}</p> : null}
      <ul aria-label={t("label")} className="max-h-96 space-y-2 overflow-y-auto p-1">
        {found.map((product) => (
          <li key={product.id}>
            <button
              type="button"
              aria-pressed={product.id === selected}
              onClick={() => onSelect(product)}
              className={`flex w-full items-center gap-3 rounded-xl border p-2 text-start outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                product.id === selected ? "border-accent bg-accent/10" : "border-line-soft"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.photo} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
              <span className="min-w-0 flex-1">
                <span dir="auto" className="block truncate text-base text-ink">{product.name}</span>
                <span className="block text-[15px] text-muted">{formatMoney(product.price, store.currency, locale)}</span>
              </span>
              {product.id === selected ? <Icon name="check" className="h-5 w-5 shrink-0 text-accent" /> : null}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
