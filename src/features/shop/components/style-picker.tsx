"use client";

import { useTranslations } from "next-intl";
import { storeStyles, type StoreStyle } from "@/features/stores/types";

// Small drawings of each store look. Their colours belong to the store, not to this app.
const looks: Record<StoreStyle, { screen: string; name: string; banner: string; card: string; button: string }> = {
  atelier: {
    screen: "bg-[#f4efe6] text-[#2c2620]",
    name: "font-serif text-start",
    banner: "h-14 bg-[#d8cbb8]",
    card: "h-9 bg-[#e6ddce]",
    button: "h-3 bg-[#2c2620]",
  },
  pop: {
    screen: "bg-[#fff3d6] text-[#1b1464]",
    name: "font-black text-start",
    banner: "h-14 rounded-2xl bg-[#ff5c8a]",
    card: "h-9 rounded-xl bg-[#4ea8ff] even:bg-[#ffc531]",
    button: "h-3 rounded-full bg-[#1b1464]",
  },
  noir: {
    screen: "bg-[#0c0c0e] text-[#d9d3c3]",
    name: "text-center tracking-[0.2em] uppercase",
    banner: "h-14 bg-[linear-gradient(135deg,#2a2a2e,#8d8778,#2a2a2e)]",
    card: "h-9 border border-[#5d584c] bg-[#17171a]",
    button: "mx-auto h-3 w-1/2 bg-[linear-gradient(90deg,#8d8778,#efe8d6,#8d8778)]",
  },
};

function StylePreview({ style, storeName }: { style: StoreStyle; storeName: string }) {
  const look = looks[style];

  return (
    <span aria-hidden className={`block space-y-1.5 overflow-hidden rounded-xl p-2 ${look.screen}`}>
      <span dir="auto" className={`block truncate text-[11px] ${look.name}`}>
        {storeName}
      </span>
      <span className={`block ${look.banner}`} />
      <span className="grid grid-cols-2 gap-1.5">
        <span className={look.card} />
        <span className={look.card} />
      </span>
      <span className={`block ${look.button}`} />
    </span>
  );
}

export function StylePicker({
  value,
  storeName,
  onChange,
}: {
  value: StoreStyle;
  storeName: string;
  onChange: (style: StoreStyle) => void;
}) {
  const t = useTranslations("shop.styles");

  return (
    <div>
      <div role="group" aria-label={t("label")} className="grid grid-cols-3 gap-2">
        {storeStyles.map((style) => (
          <button
            key={style}
            type="button"
            aria-pressed={value === style}
            onClick={() => onChange(style)}
            className={`min-w-0 rounded-2xl border-2 p-1 outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
              value === style ? "border-accent" : "border-transparent"
            }`}
          >
            <StylePreview style={style} storeName={storeName} />
            <span className={`mt-1.5 mb-0.5 block text-[15px] ${value === style ? "text-accent" : "text-soft"}`}>
              {t(`${style}.name`)}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-[15px] text-muted">{t(`${value}.description`)}</p>
    </div>
  );
}
