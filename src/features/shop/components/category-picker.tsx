"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { nicheGroups, nicheThumb, type NicheGroup } from "@/features/stores/niches";
import type { StoreCategory } from "@/features/stores/types";
import { hasWords } from "../find-words";
import { shopInput } from "./styles";

const groups = Object.entries(nicheGroups) as [NicheGroup, readonly StoreCategory[]][];

export function CategoryPicker({
  value,
  current,
  onChange,
}: {
  value: StoreCategory | null;
  // What the store is about now, when it has one already.
  current?: StoreCategory;
  onChange: (category: StoreCategory) => void;
}) {
  const t = useTranslations("shop");
  const [typed, setTyped] = useState("");
  // The name in the code is an English word, which helps a seller who types English.
  const isFound = (category: StoreCategory) => hasWords(`${t(`categories.${category}`)} ${category}`, typed);
  const found = groups.map(([group, categories]) => [group, categories.filter(isFound)] as const).filter(([, categories]) => categories.length > 0);

  return (
    <div className="space-y-4">
      <input
        type="search"
        className={shopInput}
        dir="auto"
        value={typed}
        aria-label={t("business.search")}
        placeholder={t("business.search")}
        onChange={(event) => setTyped(event.target.value)}
        // Enter would send the form around it.
        onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
      />
      <p role="status" className="text-[15px] text-muted empty:hidden">
        {found.length === 0 ? t("business.nothing") : ""}
      </p>
      {found.map(([group, categories]) => (
        <div key={group} role="group" aria-label={t(`categoryGroups.${group}`)}>
          <p className="mb-2 text-[15px] text-muted">{t(`categoryGroups.${group}`)}</p>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] gap-2">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={value === category}
                onClick={() => onChange(category)}
                className={`relative flex min-w-0 flex-col gap-1.5 rounded-2xl border p-1.5 pb-2 text-center text-[14px] leading-tight outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                  value === category ? "border-accent bg-accent/15 text-accent" : "border-line bg-white/[0.03] text-soft"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={nicheThumb(category)} alt="" width={200} height={200} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
                <span className="flex flex-1 items-center justify-center">{t(`categories.${category}`)}</span>
                {category === current ? (
                  <span className="absolute start-2.5 top-2.5 rounded-full bg-black/70 px-2.5 py-1 text-[13px] leading-none text-white">{t("business.now")}</span>
                ) : null}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
