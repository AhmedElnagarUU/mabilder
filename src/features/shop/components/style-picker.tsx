"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { Showcase } from "@/features/products/service";
import { bestStyles } from "@/features/stores/best-styles";
import { stylesFor } from "@/features/stores/niches";
import { offeredStyles, type StoreCategory, type StoreStyle } from "@/features/stores/types";
import { BestLooks } from "./best-looks";
import { LookCard } from "./look-card";
import { quietButton } from "./styles";
import { useStoreFacts } from "./use-store-facts";

type Props = { value: StoreStyle; category: StoreCategory; onChange: (style: StoreStyle) => void };

// The looks that suit what the store sells, and the one in use. The rest open on request.
export function StylePicker({ value, category, onChange, shown = [] }: Props & { shown?: StoreStyle[] }) {
  const t = useTranslations("shop.styles");
  const suited: StoreStyle[] = stylesFor(category);
  const [showAll, setShowAll] = useState(false);
  const inUse = suited.includes(value) ? [] : [value];
  const others = showAll ? offeredStyles.filter((style) => !suited.includes(style) && style !== value) : [];
  const styles = [...suited, ...inUse, ...others].filter((style) => !shown.includes(style));

  return (
    <div>
      {styles.length > 0 ? (
        <div role="group" aria-label={t("label")} className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
          {styles.map((style) => (
            <LookCard key={style} style={style} category={category} name={t(`${style}.name`)} selected={value === style} onPick={() => onChange(style)} />
          ))}
        </div>
      ) : null}
      <p className="mt-3 text-[15px] text-soft">{t(`${value}.description`)}</p>
      <p className="mt-1 text-[13px] text-muted">{t("example")}</p>
      {showAll ? null : (
        <button type="button" onClick={() => setShowAll(true)} className={`${quietButton} mt-2 w-full`}>
          {t("more")}
        </button>
      )}
    </div>
  );
}

// For a store that has something to choose by: the three that fit it best come first.
export function StoreStylePicker({ coverUrl, showcase, ...props }: Props & { coverUrl: string; showcase: Showcase }) {
  const facts = useStoreFacts(coverUrl, showcase);
  const best = facts ? bestStyles(props.category, facts) : [];
  const empty = !coverUrl && showcase.count === 0;

  return (
    <>
      {empty ? null : <BestLooks {...props} best={best} facts={facts} />}
      <StylePicker {...props} shown={best.map(({ style }) => style)} />
    </>
  );
}
