"use client";

import { useTranslations } from "next-intl";
import { useOrderChoice } from "./order-choice";

export function SizeChoice({ sizes, name, missing = false }: { sizes: string[]; name: string; missing?: boolean }) {
  const t = useTranslations("storefront.product");
  const { size, setSize } = useOrderChoice();
  const errorId = `${name}-error`;

  return (
    <fieldset className="lp-sizes" aria-describedby={missing ? errorId : undefined}>
      <legend className="s-label">{t("size")}</legend>
      <div>
        {sizes.map((item) => (
          <label key={item}>
            <input type="radio" name={name} value={item} checked={size === item} onChange={() => setSize(item)} />
            <span>{item}</span>
          </label>
        ))}
      </div>
      {missing ? (
        <p id={errorId} className="s-error">
          {t("chooseSize")}
        </p>
      ) : null}
    </fieldset>
  );
}
