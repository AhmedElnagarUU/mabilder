"use client";

import { useTranslations } from "next-intl";
import { storeCategories, type StoreCategory } from "@/features/stores/types";
import { Icon, type IconName } from "@/shared/ui/icon";

const icons: Record<StoreCategory, IconName> = { fashion: "bag", beauty: "spark", other: "tag" };

export function CategoryPicker({
  value,
  onChange,
}: {
  value: StoreCategory | null;
  onChange: (category: StoreCategory) => void;
}) {
  const t = useTranslations("shop.categories");

  return (
    <div className="grid grid-cols-3 gap-2">
      {storeCategories.map((category) => (
        <button
          key={category}
          type="button"
          aria-pressed={value === category}
          onClick={() => onChange(category)}
          className={`flex min-h-24 min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border p-2 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
            value === category ? "border-accent bg-accent/15 text-accent" : "border-line bg-white/[0.03] text-soft"
          }`}
        >
          <Icon name={icons[category]} className="h-7 w-7" />
          {t(category)}
        </button>
      ))}
    </div>
  );
}
