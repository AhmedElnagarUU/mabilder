"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { DesignPalette, StoreDesign } from "@/features/stores/design";
import { stylesFor } from "@/features/stores/niches";
import { readyDesigns } from "@/features/stores/ready-designs";
import type { StoreCategory } from "@/features/stores/types";
import { Icon } from "@/shared/ui/icon";
import { checkOwnColors } from "../../check-colors";
import { cardClass, CardName } from "./fields";

// One set of colours of each kind; ready looks with nearly the same colours are left out.
const sets = [
  "atelier", "hearth", "oud", "botanica", "pulse", "blush", "linen", "noir", "glow", "circuit", "market", "bloom", "cocoa", "paper", "pop", "paws",
] as const;
const colorNames = ["background", "ink", "accent", "soft"] as const;

function sameColors(first: DesignPalette, second: DesignPalette): boolean {
  return colorNames.every((name) => first[name] === second[name]);
}

// The name of the ready set these colours are, if they are one.
export function colorSetOf(palette: DesignPalette): (typeof sets)[number] | null {
  return sets.find((name) => sameColors(readyDesigns[name].design.palette, palette)) ?? null;
}

function OwnColors({ palette, onChange }: { palette: DesignPalette; onChange: (palette: DesignPalette, field: string) => void }) {
  const t = useTranslations("shop.customize.colors");
  const issues = checkOwnColors(palette);
  const box = useRef<HTMLDivElement>(null);

  // It opens under a long list.
  useEffect(() => box.current?.scrollIntoView({ block: "end" }), []);

  return (
    <div ref={box} className="space-y-3 pb-2">
      {issues.map((issue) => (
        <p key={issue.code} role="alert" className="text-[15px] text-danger">
          {t(`issues.${issue.code as "faint_text" | "invisible_color"}`)}
        </p>
      ))}
      <div className="grid grid-cols-2 gap-2">
        {colorNames.map((name) => (
          <label key={name} className="flex min-h-13 items-center gap-3 rounded-xl border border-line px-3 text-base text-ink">
            <input
              type="color"
              value={palette[name]}
              onChange={(event) => onChange({ ...palette, [name]: event.target.value }, `color.${name}`)}
              className="h-9 w-9 shrink-0 cursor-pointer rounded-full border-0 bg-transparent p-0"
            />
            {t(`parts.${name}`)}
          </label>
        ))}
      </div>
    </div>
  );
}

export function ColorTool({
  design, live, category, onChange,
}: { design: StoreDesign; live: DesignPalette; category: StoreCategory; onChange: (design: StoreDesign, field?: string) => void }) {
  const t = useTranslations("shop.customize.colors");
  const [own, setOwn] = useState(false);
  // The colours that suit what the store sells come first.
  const suited = sets.filter((style) => (stylesFor(category) as readonly string[]).includes(style));
  const ready = [...suited, ...sets.filter((style) => !suited.includes(style))].map((name) => ({ name, palette: readyDesigns[name].design.palette }));
  // The way back to colours of the store that are not one of the sets.
  const choices = ready.some(({ palette }) => sameColors(palette, live)) ? ready : [{ name: "live" as const, palette: live }, ...ready];

  return (
    <div className="space-y-4">
      <div role="group" aria-label={t("label")} className="grid grid-cols-3 gap-2">
        {choices.map(({ name, palette }) => {
          const chosen = sameColors(palette, design.palette);

          return (
            <button key={name} type="button" aria-pressed={chosen} onClick={() => onChange({ ...design, palette })} className={cardClass(chosen)}>
              <span className="flex h-13 items-center justify-center gap-1.5 rounded-xl border border-black/10" style={{ background: palette.background }}>
                {[palette.ink, palette.accent, palette.soft].map((color, index) => (
                  <span key={index} className="h-5 w-5 rounded-full" style={{ background: color }} />
                ))}
              </span>
              {chosen ? (
                <span className="absolute -end-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-accent text-on-accent">
                  <Icon name="check" className="h-3.5 w-3.5" />
                </span>
              ) : null}
              <CardName selected={chosen}>{t(`names.${name}`)}</CardName>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        aria-expanded={own}
        onClick={() => setOwn(!own)}
        className="flex min-h-13 w-full items-center gap-3 rounded-xl border border-line px-3 text-start text-base text-ink"
      >
        <span aria-hidden className="h-7 w-7 rounded-full bg-[conic-gradient(red,yellow,lime,aqua,blue,magenta,red)]" />
        <span className="flex-1">{t("own")}</span>
        <Icon name="chevron" className={`h-4 w-4 text-muted ${own ? "rotate-180" : ""}`} />
      </button>
      {own ? <OwnColors palette={design.palette} onChange={(palette, field) => onChange({ ...design, palette }, field)} /> : null}
    </div>
  );
}
