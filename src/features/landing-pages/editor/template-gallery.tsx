"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { chipClass, primaryButton, secondaryButton } from "@/features/shop/components/styles";
import { samplePage } from "../public/sample-page";
import { defaultTheme } from "../starters";
import { pageTemplates, type PageTemplate, type PublicPage } from "../types";
import { FullScreen } from "./full-screen";
import { PageCanvas, PageThumbnail, type MessagesByLocale } from "./page-canvas";
import { kinds, templatesFor, type Kind } from "./template-kinds";

function TemplateCard({
  template, sample, messages, onPreview, onUse,
}: {
  template: PageTemplate;
  sample: PublicPage;
  messages: MessagesByLocale;
  onPreview: () => void;
  onUse: () => void;
}) {
  const t = useTranslations("shop.pages.templates");
  const name = t(`names.${template}`);

  return (
    <li className="flex min-w-0 flex-col gap-3">
      <PageThumbnail page={sample} messages={messages} />
      <div className="flex-1">
        <h3 className="text-base font-medium text-ink">{name}</h3>
        <p className="mt-0.5 text-[15px] text-muted">{t(`about.${template}`)}</p>
      </div>
      <button type="button" aria-label={t("previewOf", { name })} aria-haspopup="dialog" onClick={onPreview} className={`${secondaryButton} w-full px-2!`}>
        {t("preview")}
      </button>
      <button type="button" aria-label={t("useNamed", { name })} onClick={onUse} className={`${primaryButton} w-full px-2! whitespace-normal!`}>
        {t("use")}
      </button>
    </li>
  );
}

export function TemplateGallery({ messages, onUse }: { messages: MessagesByLocale; onUse: (template: PageTemplate) => void }) {
  const t = useTranslations("shop.pages.templates");
  const locale = useLocale() === "ar" ? "ar" : "en";
  const [kind, setKind] = useState<Kind>("all");
  const [previewed, setPreviewed] = useState<PageTemplate | null>(null);
  const sampleOf = (template: PageTemplate) => samplePage(template, defaultTheme(template), locale);

  return (
    <div className="space-y-5">
      <div role="group" aria-label={t("kindLabel")} className="flex flex-wrap gap-2">
        {kinds.map((name) => (
          <button key={name} type="button" aria-pressed={kind === name} onClick={() => setKind(name)} className={chipClass(kind === name)}>
            {t(`kinds.${name}`)}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5">
        {templatesFor(kind, pageTemplates).map((template) => (
          <TemplateCard
            key={template}
            template={template}
            sample={sampleOf(template)}
            messages={messages}
            onPreview={() => setPreviewed(template)}
            onUse={() => onUse(template)}
          />
        ))}
      </ul>
      <p className="text-[15px] text-muted">{t("sampleNote")}</p>
      {previewed ? (
        <FullScreen
          title={t(`names.${previewed}`)}
          onClose={() => setPreviewed(null)}
          action={
            <button type="button" onClick={() => onUse(previewed)} className={`${primaryButton} h-11! px-4!`}>
              {t("use")}
            </button>
          }
        >
          <PageCanvas page={sampleOf(previewed)} messages={messages} mode="preview" />
        </FullScreen>
      ) : null}
    </div>
  );
}
