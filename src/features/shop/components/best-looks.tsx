"use client";

import { useTranslations } from "next-intl";
import { isSmallCover, type BestStyle, type StoreFacts } from "@/features/stores/best-styles";
import type { StoreCategory, StoreStyle } from "@/features/stores/types";
import { LookCard } from "./look-card";

// The three looks that fit this store, each with its reason. Nothing changes until the seller picks one and saves.
export function BestLooks({
  best, facts, value, category, onChange,
}: {
  best: BestStyle[];
  // null while the photos are being read.
  facts: StoreFacts | null;
  value: StoreStyle;
  category: StoreCategory;
  onChange: (style: StoreStyle) => void;
}) {
  const t = useTranslations("shop.styles");

  return (
    <div className="mb-5 rounded-2xl border border-accent/30 bg-accent/[0.04] p-3">
      <p className="text-[15px] font-medium text-ink">{t("best")}</p>
      <p className="mb-3 text-[13px] text-muted" aria-live="polite">{t(facts ? "bestHint" : "bestWait")}</p>
      <div role="group" aria-label={t("best")} className="grid max-w-[34rem] grid-cols-3 gap-2">
        {facts
          ? best.map(({ style, reason }) => (
              <LookCard key={style} style={style} category={category} name={t(`${style}.name`)} reason={t(`reasons.${reason}`)} selected={value === style} onPick={() => onChange(style)} />
            ))
          : [0, 1, 2].map((place) => <span key={place} aria-hidden className="m-1 aspect-[390/800] animate-pulse rounded-xl bg-white/[0.06]" />)}
      </div>
      {facts && isSmallCover(facts.cover) ? (
        <p role="status" className="mt-3 rounded-xl border border-warn/30 bg-warn-soft p-3 text-[15px] text-warn">{t("smallCover")}</p>
      ) : null}
    </div>
  );
}
