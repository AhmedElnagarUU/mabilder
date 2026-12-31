"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { stylesFor } from "@/features/stores/niches";
import { storeStyles, type StoreCategory, type StoreStyle } from "@/features/stores/types";
import { quietButton } from "./styles";
import { StylePreview } from "./style-preview";

// The looks that suit what the store sells, and the one in use. The rest open on request.
export function StylePicker({
  value,
  category,
  storeName,
  onChange,
}: {
  value: StoreStyle;
  category: StoreCategory;
  storeName: string;
  onChange: (style: StoreStyle) => void;
}) {
  const t = useTranslations("shop.styles");
  const suited: StoreStyle[] = stylesFor(category);
  const [showAll, setShowAll] = useState(false);
  const others = storeStyles.filter((style) => !suited.includes(style) && (showAll || style === value));

  return (
    <div>
      <div role="group" aria-label={t("label")} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[...suited, ...others].map((style) => (
          <button
            key={style}
            type="button"
            aria-pressed={value === style}
            onClick={() => onChange(style)}
            className={`min-w-0 rounded-2xl border-2 p-1 outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
              value === style ? "border-accent" : "border-transparent"
            }`}
          >
            <StylePreview style={style} category={category} storeName={storeName} />
            <span className={`mt-1.5 mb-0.5 block text-[15px] ${value === style ? "text-accent" : "text-soft"}`}>
              {t(`${style}.name`)}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-[15px] text-muted">{t(`${value}.description`)}</p>
      {showAll ? null : (
        <button type="button" onClick={() => setShowAll(true)} className={`${quietButton} mt-2 w-full`}>
          {t("more")}
        </button>
      )}
    </div>
  );
}
