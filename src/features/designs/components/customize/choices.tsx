"use client";

import { useTranslations } from "next-intl";
import { FormField } from "@/features/shop/components/form-field";
import { chipClass } from "@/features/shop/components/styles";
import type { StoreDesign } from "@/features/stores/design";

type ChoiceName =
  | "fonts" | "header" | "hero" | "categories" | "cards" | "grid" | "photoRatio" | "corners" | "spacing" | "photoFit";

// One part of the design, picked by name.
export function Choices<Name extends ChoiceName>({
  name,
  options,
  value,
  onChange,
}: {
  name: Name;
  options: readonly StoreDesign[Name][];
  value: StoreDesign[Name];
  onChange: (value: StoreDesign[Name]) => void;
}) {
  const t = useTranslations("shop.customize.choices");
  type ChoiceKey = Parameters<typeof t>[0];

  return (
    <FormField group label={t(`${name}.label` as ChoiceKey)}>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === value}
            onClick={() => onChange(option)}
            className={chipClass(option === value)}
          >
            {t(`${name}.${option}` as ChoiceKey)}
          </button>
        ))}
      </div>
    </FormField>
  );
}
