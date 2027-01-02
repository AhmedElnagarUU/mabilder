"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { Product } from "@/features/products/types";
import { formatMoney } from "@/features/stores/money";
import type { StoreCurrency, StoreLocale } from "@/features/stores/types";
import { Link } from "@/shared/i18n/navigation";
import { WarmLink } from "@/shared/i18n/warm-link";
import { Badge } from "@/shared/ui/badge";
import { Icon } from "@/shared/ui/icon";
import { productGroups, type ProductGroup } from "../category-filter";
import { chipClass, panel, primaryButton } from "./styles";

function ProductState({ product }: { product: Product }) {
  const t = useTranslations("shop.products");

  if (!product.active) {
    return <Badge className="text-[13px]!">{t("hidden")}</Badge>;
  }

  if (product.stock === 0) {
    return (
      <Badge tone="danger" className="text-[13px]!">
        {t("soldOut")}
      </Badge>
    );
  }

  const stock = t("stock", { count: product.stock });

  return (
    <span className="block truncate text-[15px] text-muted">
      {product.category ? (
        <>
          <bdi>{product.category}</bdi> ·{" "}
        </>
      ) : null}
      {stock}
    </span>
  );
}

// null: all of them. "": those without a category.
function Groups({ groups, count, value, onChange }: { groups: ProductGroup[]; count: number; value: string | null; onChange: (value: string | null) => void }) {
  const t = useTranslations("shop.products");

  return (
    <div role="group" aria-label={t("show")} className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      <button type="button" aria-pressed={value === null} onClick={() => onChange(null)} className={`${chipClass(value === null)} shrink-0`}>
        {t("all")} {count}
      </button>
      {groups.map(({ category, count: size }) => (
        <button key={category} type="button" aria-pressed={value === category} onClick={() => onChange(category)} className={`${chipClass(value === category)} shrink-0`}>
          <bdi>{category || t("noCategory")}</bdi> {size}
        </button>
      ))}
    </div>
  );
}

export function ProductList({
  products,
  categories,
  currency,
  locale,
}: {
  products: Product[];
  categories: string[];
  currency: StoreCurrency;
  locale: StoreLocale;
}) {
  const t = useTranslations("shop.products");
  const [chosen, setChosen] = useState<string | null>(null);
  const groups = productGroups(products, categories);
  // The last product of the chosen one may have moved away.
  const group = groups.some(({ category }) => category === chosen) ? chosen : null;
  const shown = group === null ? products : products.filter((product) => product.category === group);

  if (products.length === 0) {
    return (
      <div className={`${panel} space-y-4 py-10 text-center`}>
        <Icon name="camera" className="mx-auto h-10 w-10 text-accent" />
        <p className="text-base text-soft">{t("empty")}</p>
        <Link href="/shop/products/new" className={primaryButton}>
          {t("addFirst")}
        </Link>
      </div>
    );
  }

  return (
    <>
      {groups.length > 0 ? <Groups groups={groups} count={products.length} value={group} onChange={setChosen} /> : null}
      <ul className="space-y-2">
      {shown.map((product) => (
        <li key={product.id}>
          <WarmLink href={`/shop/products/${product.id}`} className={`${panel} flex items-center gap-3 p-3`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.photos[0]} alt="" loading="lazy" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
            <span className="min-w-0 flex-1 space-y-1">
              <span dir="auto" className="block truncate text-base font-medium text-ink">
                {product.name}
              </span>
              <span className="block text-base text-soft">{formatMoney(product.price, currency, locale)}</span>
              <ProductState product={product} />
            </span>
            <Icon name="chevron" className="h-5 w-5 shrink-0 -rotate-90 text-muted rtl:rotate-90" />
          </WarmLink>
        </li>
      ))}
      </ul>
    </>
  );
}
