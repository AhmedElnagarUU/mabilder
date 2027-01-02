"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { shopInput } from "@/features/shop/components/styles";
import { hasWords } from "@/features/shop/find-words";

export type ChoosableProduct = { id: string; name: string; photo: string; category: string };

type Props = { products: ChoosableProduct[]; name: string; chosen: string[]; onChange: (ids: string[]) => void };

// Which products are in the category. A product is in one category, so choosing it here takes it out of the other.
export function ProductChoice({ products, name, chosen, onChange }: Props) {
  const t = useTranslations("shop.categoriesPage");
  const [typed, setTyped] = useState("");
  const shown = products.filter((product) => hasWords(product.name, typed));

  return (
    <div className="space-y-2">
      <input type="search" className={shopInput} dir="auto" value={typed} placeholder={t("searchProducts")} aria-label={t("searchProducts")} onChange={(event) => setTyped(event.target.value)} />
      <ul className="max-h-96 space-y-1 overflow-y-auto">
        {shown.map((product) => {
          const checked = chosen.includes(product.id);

          return (
            <li key={product.id}>
              <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl px-2 hover:bg-white/[0.04]">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onChange(checked ? chosen.filter((id) => id !== product.id) : [...chosen, product.id])}
                  className="h-5 w-5 shrink-0 accent-accent"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={product.photo} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                <span className="min-w-0">
                  <span className="block truncate text-base text-ink">
                    <bdi>{product.name}</bdi>
                  </span>
                  {product.category && product.category !== name ? (
                    <span className="block truncate text-[14px] text-muted">{t("nowIn", { name: product.category })}</span>
                  ) : null}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {shown.length === 0 ? <p className="text-[15px] text-muted">{t("noneFound")}</p> : null}
    </div>
  );
}
