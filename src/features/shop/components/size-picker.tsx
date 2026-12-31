"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { chipClass, secondaryButton, shopInput } from "./styles";

const commonSizes = ["S", "M", "L", "XL", "XXL"];

export function SizePicker({ sizes, onChange }: { sizes: string[]; onChange: (sizes: string[]) => void }) {
  const t = useTranslations("shop.form");
  const [custom, setCustom] = useState("");
  const options = [...commonSizes, ...sizes.filter((size) => !commonSizes.includes(size))];

  function toggle(size: string): void {
    onChange(sizes.includes(size) ? sizes.filter((item) => item !== size) : [...sizes, size]);
  }

  function addCustom(): void {
    const size = custom.trim();

    if (size && !sizes.includes(size)) {
      onChange([...sizes, size]);
    }

    setCustom("");
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {options.map((size) => (
          <button
            key={size}
            type="button"
            aria-pressed={sizes.includes(size)}
            onClick={() => toggle(size)}
            className={chipClass(sizes.includes(size))}
          >
            <bdi>{size}</bdi>
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          className={shopInput}
          dir="auto"
          value={custom}
          maxLength={20}
          placeholder={t("otherSize")}
          aria-label={t("otherSize")}
          onChange={(event) => setCustom(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addCustom();
            }
          }}
        />
        <button type="button" disabled={!custom.trim()} onClick={addCustom} className={`${secondaryButton} shrink-0`}>
          {t("addSize")}
        </button>
      </div>
    </div>
  );
}
