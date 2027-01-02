"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/shared/ui/icon";
import { FormField } from "./form-field";
import { chipClass, secondaryButton, shopInput } from "./styles";

type Props = { value: string; categories: string[]; error?: string; onChange: (category: string) => void };

// One category for a product, or none. A new one is saved together with the product.
export function ProductCategory({ value, categories, error, onChange }: Props) {
  const t = useTranslations("shop.form");
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const shown = value && !categories.includes(value) ? [...categories, value] : categories;

  function add(): void {
    const typed = name.trim();

    if (typed) {
      onChange(categories.find((category) => category.toLowerCase() === typed.toLowerCase()) ?? typed);
      setName("");
      setAdding(false);
    }
  }

  return (
    <FormField group label={t("category")} error={error}>
      <div className="flex flex-wrap gap-2">
        {shown.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={value === category}
            onClick={() => onChange(value === category ? "" : category)}
            className={chipClass(value === category)}
          >
            {value === category ? <Icon name="check" className="h-4 w-4" /> : null}
            <bdi>{category}</bdi>
          </button>
        ))}
        <button type="button" aria-expanded={adding} onClick={() => setAdding(!adding)} className={`${chipClass(false)} border-dashed text-accent!`}>
          <Icon name="plus" className="h-4 w-4" />
          {t("newCategory")}
        </button>
      </div>
      {adding ? (
        <div className="mt-3 rounded-panel border border-accent/40 p-4">
          <FormField label={t("newCategory")} hint={t("newCategoryHint")}>
            <span className="flex gap-2">
              <input
                className={shopInput}
                dir="auto"
                maxLength={40}
                value={name}
                placeholder={t("categoryPlaceholder")}
                onChange={(event) => setName(event.target.value)}
                // Enter adds the category instead of sending the product.
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    add();
                  }
                }}
              />
              <button type="button" disabled={!name.trim()} onClick={add} className={`${secondaryButton} shrink-0`}>
                {t("addSize")}
              </button>
            </span>
          </FormField>
        </div>
      ) : null}
    </FormField>
  );
}
