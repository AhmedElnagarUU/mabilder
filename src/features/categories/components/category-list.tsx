"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ErrorMessage } from "@/features/shop/components/error-message";
import { panel, primaryButton, quietButton, secondaryButton } from "@/features/shop/components/styles";
import { categoriesPath, newCategoryPath } from "@/features/shop/store-path";
import { useSave } from "@/features/shop/use-save";
import { Link } from "@/shared/i18n/navigation";
import { WarmLink } from "@/shared/i18n/warm-link";
import { moveItem } from "@/shared/move-item";
import { Badge } from "@/shared/ui/badge";
import { Icon } from "@/shared/ui/icon";
import type { ListedCategory } from "../types";

function CategoryPhoto({ category }: { category: ListedCategory }) {
  const url = category.photoUrl ?? category.productPhoto;

  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
  ) : (
    <span aria-hidden className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-muted">
      <Icon name="folder" className="h-6 w-6" />
    </span>
  );
}

function CategoryFacts({ category }: { category: ListedCategory }) {
  const t = useTranslations("shop.categoriesPage");

  return (
    <span className="min-w-0 flex-1 space-y-1">
      <span className="block truncate text-base font-medium text-ink">
        <bdi>{category.name}</bdi>
      </span>
      <span className="flex flex-wrap items-center gap-2 text-[15px] text-muted">
        {category.productCount > 0 ? t("count", { count: category.productCount }) : t("noProducts")}
        {category.hidden ? <Badge className="text-[13px]!">{t("hidden")}</Badge> : null}
      </span>
      {category.description || category.hidden ? null : <span className="block text-[14px] text-accent">{t("addDescription")}</span>}
    </span>
  );
}

function OrderRows({ categories, onDone }: { categories: ListedCategory[]; onDone: () => void }) {
  const t = useTranslations("shop.categoriesPage");
  const common = useTranslations("shop.common");
  const { busy, error, send } = useSave();
  const [order, setOrder] = useState(categories);

  async function save(): Promise<void> {
    if (await send("/api/categories/order", "PUT", { ids: order.map(({ id }) => id) })) {
      onDone();
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-[15px] text-muted">{t("orderHint")}</p>
      <ul className="space-y-2">
        {order.map((category, index) => (
          <li key={category.id} className={`${panel} flex items-center gap-3 p-3`}>
            <CategoryPhoto category={category} />
            <span className="min-w-0 flex-1 truncate text-base font-medium text-ink">
              <bdi>{category.name}</bdi>
            </span>
            {([-1, 1] as const).map((step) => (
              <button
                key={step}
                type="button"
                disabled={busy || index + step < 0 || index + step >= order.length}
                aria-label={t(step < 0 ? "moveUp" : "moveDown", { name: category.name })}
                onClick={() => setOrder(moveItem(order, index, step))}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-soft outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-30"
              >
                <Icon name="chevron" className={`h-5 w-5 ${step < 0 ? "rotate-180" : ""}`} />
              </button>
            ))}
          </li>
        ))}
      </ul>
      <ErrorMessage code={error} />
      <div className="flex gap-2">
        <button type="button" disabled={busy} onClick={() => void save()} className={`${primaryButton} flex-1`}>
          {busy ? common("saving") : t("saveOrder")}
        </button>
        <button type="button" disabled={busy} onClick={onDone} className={secondaryButton}>
          {common("cancel")}
        </button>
      </div>
    </div>
  );
}

export function CategoryList({ categories }: { categories: ListedCategory[] }) {
  const t = useTranslations("shop.categoriesPage");
  const [ordering, setOrdering] = useState(false);

  if (categories.length === 0) {
    return (
      <div className={`${panel} space-y-4 py-10 text-center`}>
        <Icon name="folder" className="mx-auto h-10 w-10 text-accent" />
        <p className="mx-auto max-w-md text-base text-soft">{t("empty")}</p>
        <Link href={newCategoryPath} className={primaryButton}>
          {t("add")}
        </Link>
      </div>
    );
  }

  if (ordering) {
    return <OrderRows categories={categories} onDone={() => setOrdering(false)} />;
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Link href={newCategoryPath} className={`${primaryButton} max-md:w-full`}>
          <Icon name="plus" className="h-5 w-5" />
          {t("add")}
        </Link>
        {categories.length > 1 ? (
          <button type="button" onClick={() => setOrdering(true)} className={`${quietButton} max-md:w-full`}>
            {t("changeOrder")}
          </button>
        ) : null}
      </div>
      <ul className="space-y-2">
        {categories.map((category) => (
          <li key={category.id}>
            <WarmLink href={`${categoriesPath}/${category.id}`} className={`${panel} flex items-center gap-3 p-3`}>
              <CategoryPhoto category={category} />
              <CategoryFacts category={category} />
              <Icon name="chevron" className="h-5 w-5 shrink-0 -rotate-90 text-muted rtl:rotate-90" />
            </WarmLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
