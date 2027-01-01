"use client";

import { useTranslations } from "next-intl";
import { PhotoField, TextField } from "@/features/designs/components/customize/fields";
import type { PageSection } from "../types";
import { ItemsEditor } from "./items-editor";

// The words of one part. `onChange` takes only what changed, so a slow photo never undoes newer words.
export function SectionFields({ section, onChange }: { section: PageSection; onChange: (changes: object) => void }) {
  const t = useTranslations("shop.pages.parts");
  const title = (label: string) => (
    <TextField label={label} max={80} value={"title" in section ? section.title : ""} onChange={(value) => onChange({ title: value })} />
  );

  if (section.type === "hero") {
    return (
      <>
        <TextField label={t("headline")} max={90} value={section.headline} onChange={(headline) => onChange({ headline })} />
        <TextField label={t("heroText")} rows={3} max={240} value={section.text} onChange={(text) => onChange({ text })} />
        <TextField label={t("badge")} hint={t("badgeHint")} max={40} value={section.badge} onChange={(badge) => onChange({ badge })} />
      </>
    );
  }

  if (section.type === "order") {
    return (
      <>
        {title(t("title"))}
        <TextField label={t("orderNote")} hint={t("orderNoteHint")} rows={2} max={240} value={section.note} onChange={(note) => onChange({ note })} />
      </>
    );
  }

  if (section.type === "gallery") {
    return (
      <>
        {title(t("title"))}
        <p className="text-[15px] text-muted">{t("galleryHint")}</p>
      </>
    );
  }

  if (section.type === "story") {
    return (
      <>
        {title(t("title"))}
        <TextField label={t("storyText")} rows={6} max={1500} value={section.text} onChange={(text) => onChange({ text })} />
        <PhotoField
          label={t("storyPhoto")}
          url={section.photo ?? undefined}
          onChange={(photo) => onChange({ photo })}
          onRemove={() => onChange({ photo: null })}
        />
      </>
    );
  }

  return (
    <>
      {section.type === "reviews" ? <p className="rounded-xl bg-warn-soft px-4 py-3 text-[15px] text-ink">{t("reviewsHint")}</p> : null}
      {title(t("title"))}
      <ItemsEditor section={section} onChange={(items) => onChange({ items })} />
    </>
  );
}
