"use client";

import { useTranslations } from "next-intl";
import { nicheGroups, nicheThumb, type NicheGroup } from "@/features/stores/niches";
import type { StoreCategory } from "@/features/stores/types";

const groups = Object.entries(nicheGroups) as [NicheGroup, readonly StoreCategory[]][];

export function CategoryPicker({
  value,
  onChange,
}: {
  value: StoreCategory | null;
  onChange: (category: StoreCategory) => void;
}) {
  const t = useTranslations("shop");

  return (
    <div className="space-y-4">
      {groups.map(([group, categories]) => (
        <div key={group} role="group" aria-label={t(`categoryGroups.${group}`)}>
          <p className="mb-2 text-[15px] text-muted">{t(`categoryGroups.${group}`)}</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={value === category}
                onClick={() => onChange(category)}
                className={`flex min-w-0 flex-col gap-1.5 rounded-2xl border p-1.5 pb-2 text-center text-[14px] leading-tight outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                  value === category ? "border-accent bg-accent/15 text-accent" : "border-line bg-white/[0.03] text-soft"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={nicheThumb(category)} alt="" width={200} height={200} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
                <span className="flex flex-1 items-center justify-center">{t(`categories.${category}`)}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
