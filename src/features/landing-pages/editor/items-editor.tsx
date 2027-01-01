"use client";

import { useTranslations } from "next-intl";
import { TextField } from "@/features/designs/components/customize/fields";
import { secondaryButton } from "@/features/shop/components/styles";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { emptyItem, itemFields, type ListSection } from "./sections";

type Item = Record<string, string | number>;

const limits = { title: 80, text: 240, label: 60, value: 120, question: 160, answer: 600, name: 60 } as const;
type WordField = keyof typeof limits;

const longWords: WordField[] = ["text", "answer"];

function Rating({ value, onChange }: { value: number; onChange: (rating: number) => void }) {
  const t = useTranslations("shop.pages.items");

  return (
    <div role="group" aria-label={t("rating")}>
      <span className="mb-1.5 block text-[15px] font-medium text-soft">{t("rating")}</span>
      <div dir="ltr" className="flex gap-1 rtl:justify-end">
        {[1, 2, 3, 4, 5].map((stars) => (
          <button
            key={stars}
            type="button"
            aria-pressed={value === stars}
            aria-label={t("stars", { count: stars })}
            onClick={() => onChange(stars)}
            className={`grid h-11 w-11 place-items-center rounded-lg text-2xl outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${stars <= value ? "text-accent" : "text-muted"}`}
          >
            <span aria-hidden>{stars <= value ? "★" : "☆"}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// The list inside a part: good points, facts, steps, questions or customers' words.
export function ItemsEditor({ section, onChange }: { section: ListSection; onChange: (items: Item[]) => void }) {
  const t = useTranslations("shop.pages.items");
  const { needed, optional, max } = itemFields[section.type];
  const fields = [...needed, ...optional] as WordField[];
  const items = section.items as Item[];

  function set(index: number, field: string, value: string | number): void {
    onChange(items.map((item, position) => (position === index ? { ...item, [field]: value } : item)));
  }

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <fieldset key={index} className="space-y-3 rounded-xl border border-line p-3">
          <legend className="sr-only">{t("number", { number: index + 1 })}</legend>
          {fields.map((field) => (
            <TextField
              key={field}
              label={t(`fields.${field}`)}
              value={String(item[field])}
              max={section.type === "reviews" && field === "text" ? 400 : limits[field]}
              rows={longWords.includes(field) ? 2 : undefined}
              onChange={(value) => set(index, field, value)}
            />
          ))}
          {section.type === "reviews" ? <Rating value={Number(item.rating)} onChange={(rating) => set(index, "rating", rating)} /> : null}
          <button
            type="button"
            aria-label={t("removeNumber", { number: index + 1 })}
            onClick={() => onChange(items.filter((_, position) => position !== index))}
            className={buttonClass("danger", "md", "w-full text-[15px]!")}
          >
            <Icon name="trash" className="h-4 w-4" />
            {t("remove")}
          </button>
        </fieldset>
      ))}
      {items.length < max ? (
        <button type="button" onClick={() => onChange([...items, emptyItem(section.type)])} className={`${secondaryButton} w-full`}>
          <Icon name="plus" className="h-5 w-5" />
          {t("add")}
        </button>
      ) : (
        <p className="text-[15px] text-muted">{t("full", { max })}</p>
      )}
    </div>
  );
}
