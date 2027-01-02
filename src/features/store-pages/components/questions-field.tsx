"use client";

import { useTranslations } from "next-intl";
import { FormField } from "@/features/shop/components/form-field";
import { panel, quietButton, secondaryButton, shopInput } from "@/features/shop/components/styles";
import { MAX_QUESTIONS, type PageContent } from "../types";

type Question = PageContent["questions"][number];

export function QuestionsField({ items, error, onChange }: { items: Question[]; error?: string; onChange: (items: Question[]) => void }) {
  const t = useTranslations("shop.storePages");
  const change = (index: number, next: Partial<Question>) => onChange(items.map((item, place) => (place === index ? { ...item, ...next } : item)));

  return (
    <FormField group label={t("questions")} error={error}>
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={index} className={`${panel} space-y-2`}>
            <input className={shopInput} dir="auto" maxLength={160} value={item.question} aria-label={t("question")} placeholder={t("question")} onChange={(event) => change(index, { question: event.target.value })} />
            <textarea className={`${shopInput} resize-y`} dir="auto" rows={2} maxLength={1000} value={item.answer} aria-label={t("answer")} placeholder={t("answer")} onChange={(event) => change(index, { answer: event.target.value })} />
            <button type="button" className={quietButton} onClick={() => onChange(items.filter((_, place) => place !== index))}>
              {t("removeQuestion")}
            </button>
          </div>
        ))}
        {items.length < MAX_QUESTIONS ? (
          <button type="button" className={`${secondaryButton} w-full`} onClick={() => onChange([...items, { question: "", answer: "" }])}>
            {t("addQuestion")}
          </button>
        ) : null}
      </div>
    </FormField>
  );
}
