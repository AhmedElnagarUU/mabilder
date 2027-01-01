"use client";

import { useTranslations } from "next-intl";

type Tab = "page" | "style";

const tabs: readonly Tab[] = ["page", "style"];

// On a phone, while no settings are open: the two ways in, under the store.
export function StartBar({ onOpen }: { onOpen: (tab: Tab) => void }) {
  const t = useTranslations("shop.customize");

  return (
    <div className="space-y-2.5 border-t border-line bg-surface px-4 pt-3 pb-[calc(0.875rem+env(safe-area-inset-bottom))]">
      <p className="text-center text-[15px] text-soft">{t("tapHint")}</p>
      <div className="grid grid-cols-2 gap-2.5">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => onOpen(tab)}
            className="min-h-16 rounded-2xl border border-accent px-2 py-2.5 text-center outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <span className="block text-base font-medium text-accent">{t(`tabs.${tab}`)}</span>
            <span className="block text-[13px] leading-snug text-muted">{t(`tabs.${tab}Hint`)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function PageTabs({ tab, onOpen }: { tab: Tab; onOpen: (tab: Tab) => void }) {
  const t = useTranslations("shop.customize.tabs");

  return (
    <div role="group" aria-label={t("label")} className="grid flex-1 grid-cols-2 gap-1 rounded-full border border-line p-1">
      {tabs.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={tab === name}
          onClick={() => onOpen(name)}
          className={`min-h-11 rounded-full text-base outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${tab === name ? "bg-accent font-medium text-on-accent" : "text-soft"}`}
        >
          {t(name)}
        </button>
      ))}
    </div>
  );
}
