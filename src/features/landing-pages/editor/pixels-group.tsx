"use client";

import { useTranslations } from "next-intl";
import { FormField } from "@/features/shop/components/form-field";
import { shopInput } from "@/features/shop/components/styles";
import { pixelNames } from "@/features/stores/marketing";
import { Spot } from "./group-panel";
import type { GroupProps } from "./group-props";

export function PixelsGroup({ draft, change, errorOf }: GroupProps) {
  const t = useTranslations("shop.pages.pixels");
  const marketing = useTranslations("shop.marketing");

  return (
    <>
      <p className="text-[15px] text-muted">
        {t("hint")} {marketing("pixelHelp")}
      </p>
      {pixelNames.map((name) => (
        <Spot key={name} field={`pixels.${name}`}>
          <FormField label={marketing(`pixels.${name}.label`)} error={errorOf(`pixels.${name}`)}>
            <input
              className={shopInput}
              dir="ltr"
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              value={draft.pixels[name]}
              onChange={(event) => {
                const text = event.target.value;
                change((current) => ({ ...current, pixels: { ...current.pixels, [name]: text } }));
              }}
            />
          </FormField>
        </Spot>
      ))}
    </>
  );
}
