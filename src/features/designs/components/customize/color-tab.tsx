"use client";

import { useTranslations } from "next-intl";
import { FormField } from "@/features/shop/components/form-field";
import type { DesignPalette } from "@/features/stores/design";
import { readyDesigns } from "@/features/stores/ready-designs";
import { storeStyles } from "@/features/stores/types";

const colorNames = ["background", "ink", "accent", "soft"] as const;

function isSame(first: DesignPalette, second: DesignPalette): boolean {
  return colorNames.every((name) => first[name] === second[name]);
}

function ReadyPalettes({ palette, onChange }: { palette: DesignPalette; onChange: (palette: DesignPalette) => void }) {
  const t = useTranslations("shop");

  return (
    <FormField group label={t("customize.readyColors")}>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10 md:grid-cols-7">
        {storeStyles.map((style) => {
          const ready = readyDesigns[style].design.palette;
          const selected = isSame(ready, palette);

          return (
            <button
              key={style}
              type="button"
              aria-pressed={selected}
              aria-label={t(`styles.${style}.name`)}
              onClick={() => onChange(ready)}
              className={`flex h-12 overflow-hidden rounded-xl border-2 outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                selected ? "border-accent" : "border-line"
              }`}
            >
              {[ready.background, ready.soft, ready.accent, ready.ink].map((color, index) => (
                <span key={index} className="h-full flex-1" style={{ background: color }} />
              ))}
            </button>
          );
        })}
      </div>
    </FormField>
  );
}

export function ColorTab({ palette, onChange }: { palette: DesignPalette; onChange: (palette: DesignPalette) => void }) {
  const t = useTranslations("shop.customize");

  return (
    <>
      <ReadyPalettes palette={palette} onChange={onChange} />
      <FormField group label={t("ownColors")}>
        <div className="grid grid-cols-2 gap-2">
          {colorNames.map((name) => (
            <label key={name} className="flex min-h-14 min-w-0 cursor-pointer items-center gap-3 rounded-xl border border-line bg-white/[0.03] px-3 text-[15px] text-soft">
              <input
                type="color"
                value={palette[name]}
                onChange={(event) => onChange({ ...palette, [name]: event.target.value })}
                className="h-9 w-9 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent p-0"
              />
              {t(`colors.${name}`)}
            </label>
          ))}
        </div>
      </FormField>
    </>
  );
}
