"use client";

import { useTranslations } from "next-intl";
import type { PublicProduct } from "@/features/products/types";
import { FormField } from "@/features/shop/components/form-field";
import { quietButton, shopInput } from "@/features/shop/components/styles";
import type { DesignSection } from "@/features/stores/design";
import { PhotoField, PhotoList, TextField } from "./fields";

type SectionOf<Type extends DesignSection["type"]> = Extract<DesignSection, { type: Type }>;
type Props<Type extends DesignSection["type"]> = { section: SectionOf<Type>; onChange: (section: DesignSection, field?: string) => void };

const MAX_PHOTOS = 8;
const MAX_QUESTIONS = 8;

function FeaturedFields({ section, products, onChange }: Props<"featured"> & { products: PublicProduct[] }) {
  const t = useTranslations("shop.customize.fields");

  return (
    <FormField label={t("product")}>
      <select className={shopInput} value={section.productId} onChange={(event) => onChange({ ...section, productId: event.target.value })}>
        {products.some((product) => product.id === section.productId) ? null : <option value={section.productId}>{t("chooseProduct")}</option>}
        {products.map((product) => (
          <option key={product.id} value={product.id}>
            {product.name}
          </option>
        ))}
      </select>
    </FormField>
  );
}

function StoryFields({ section, onChange }: Props<"story">) {
  const t = useTranslations("shop.customize.fields");

  return (
    <>
      <TextField label={t("text")} hint={t("storyHint")} value={section.text} max={600} rows={4} onChange={(text) => onChange({ ...section, text }, "text")} />
      <PhotoField label={t("photo")} url={section.photoUrl} onChange={(photoUrl) => onChange({ ...section, photoUrl })} onRemove={() => onChange({ ...section, photoUrl: undefined })} />
    </>
  );
}

function BannerFields({ section, onChange }: Props<"banner">) {
  const t = useTranslations("shop.customize.fields");

  return (
    <>
      <TextField label={t("optionalText")} value={section.text ?? ""} max={160} rows={2} onChange={(text) => onChange({ ...section, text }, "text")} />
      <PhotoField label={t("photo")} url={section.photoUrl} onChange={(photoUrl) => onChange({ ...section, photoUrl })} />
    </>
  );
}

function QuestionFields({ section, onChange }: Props<"questions">) {
  const t = useTranslations("shop.customize.fields");
  const setItem = (index: number, changes: Partial<(typeof section.items)[number]>) =>
    onChange(
      { ...section, items: section.items.map((item, position) => (position === index ? { ...item, ...changes } : item)) },
      `${Object.keys(changes)[0]}.${index}`,
    );

  return (
    <>
      {section.items.map((item, index) => (
        <div key={index} className="space-y-3 border-t border-line-soft pt-3">
          <TextField label={t("question")} value={item.question} max={120} onChange={(question) => setItem(index, { question })} />
          <TextField label={t("answer")} value={item.answer} max={500} rows={2} onChange={(answer) => setItem(index, { answer })} />
          {section.items.length > 1 ? (
            <button type="button" className={quietButton} onClick={() => onChange({ ...section, items: section.items.filter((_, position) => position !== index) })}>
              {t("removeQuestion")}
            </button>
          ) : null}
        </div>
      ))}
      {section.items.length < MAX_QUESTIONS ? (
        <button type="button" className={`${quietButton} w-full`} onClick={() => onChange({ ...section, items: [...section.items, { question: "", answer: "" }] })}>
          {t("addQuestion")}
        </button>
      ) : null}
    </>
  );
}

function OwnFields({ section, products, onChange }: { section: DesignSection; products: PublicProduct[]; onChange: (section: DesignSection, field?: string) => void }) {
  const t = useTranslations("shop.customize.fields");

  switch (section.type) {
    case "products":
    case "categories":
      return null;
    case "featured":
      return <FeaturedFields section={section} products={products} onChange={onChange} />;
    case "story":
      return <StoryFields section={section} onChange={onChange} />;
    case "banner":
      return <BannerFields section={section} onChange={onChange} />;
    case "gallery":
      return (
        <FormField group label={t("photos")} hint={t("photosHint")}>
          <PhotoList urls={section.photoUrls} max={MAX_PHOTOS} onChange={(photoUrls) => onChange({ ...section, photoUrls })} />
        </FormField>
      );
    case "statement":
      return <TextField label={t("sentence")} value={section.text} max={160} rows={2} onChange={(text) => onChange({ ...section, text }, "text")} />;
    case "ticker":
      return <TextField label={t("lines")} hint={t("linesHint")} value={section.items.join("\n")} rows={4} onChange={(text) => onChange({ ...section, items: text.split("\n") }, "items")} />;
    case "questions":
      return <QuestionFields section={section} onChange={onChange} />;
  }
}

const needsTitle = ["story", "banner", "questions"];

export function PartFields(props: { section: DesignSection; products: PublicProduct[]; onChange: (section: DesignSection, field?: string) => void }) {
  const t = useTranslations("shop.customize.fields");
  const { section, onChange } = props;

  return (
    <div className="space-y-4">
      {section.type === "statement" || section.type === "ticker" ? null : (
        <TextField
          label={t(needsTitle.includes(section.type) ? "title" : "optionalTitle")}
          value={section.title ?? ""}
          max={80}
          onChange={(title) => onChange({ ...section, title }, "title")}
        />
      )}
      <OwnFields {...props} />
    </div>
  );
}
