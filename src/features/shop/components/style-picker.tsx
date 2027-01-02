"use client";

import { useTranslations } from "next-intl";
import { groupStyles } from "@/features/stores/best-styles";
import type { StoreCategory, StoreStyle } from "@/features/stores/types";
import { LookCard } from "./look-card";

type Props = { value: StoreStyle; category: StoreCategory; onChange: (style: StoreStyle) => void };

// Every look on one page: first those for what the store sells, then the rest.
export function StylePicker({ value, category, onChange }: Props) {
  const t = useTranslations("shop");
  const { fitting, others } = groupStyles(category);
  const groups = [
    { title: t("themes.goodFor", { name: t(`categories.${category}`) }), styles: fitting },
    { title: t("themes.others"), styles: others },
  ];

  return (
    <div className="space-y-6">
      <p className="text-[15px] text-muted">{t("styles.example")}</p>
      {groups.map(({ title, styles }) => (
        <div key={title} role="group" aria-label={title}>
          <h2 className="mb-3 text-base font-medium text-ink">{title}</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
            {styles.map((style) => (
              <LookCard key={style} style={style} name={t(`styles.${style}.name`)} selected={value === style} onPick={() => onChange(style)} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
