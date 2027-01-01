"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/shared/ui/icon";
import type { MissingPart } from "../types";

// What the page still needs before customers can open it. In the editor each line goes to its box.
export function MissingList({ missing, onOpen }: { missing: MissingPart[]; onOpen?: (part: MissingPart) => void }) {
  const t = useTranslations("shop.pages.missing");

  return (
    <div role="alert" className="rounded-xl border border-warn/25 bg-warn-soft px-4 py-3 text-[15px] text-ink">
      <p className="font-medium">{t("title")}</p>
      <ul className="mt-1">
        {missing.map((part) => (
          <li key={part}>
            {onOpen ? (
              <button
                type="button"
                onClick={() => onOpen(part)}
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg text-start underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                {t(`parts.${part}`)}
                <Icon name="arrow" className="h-4 w-4 shrink-0 rtl:rotate-180" />
              </button>
            ) : (
              <span className="block py-1">{t(`parts.${part}`)}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
