"use client";

import { useTranslations } from "next-intl";
import { cardClass, CardName } from "@/features/designs/components/customize/fields";
import { chipClass } from "@/features/shop/components/styles";
import { samplePage } from "../public/sample-page";
import { pageThemeColors } from "../public/themes";
import { defaultTheme, mergeTemplate } from "../starters";
import { pageTemplates, pageThemes, type PageTemplate, type PageTheme } from "../types";
import type { GroupProps } from "./group-props";
import { PageThumbnail, type MessagesByLocale } from "./page-canvas";

function Templates({ draft, change, messages }: GroupProps & { messages: MessagesByLocale }) {
  const t = useTranslations("shop.pages");

  function choose(template: PageTemplate): void {
    change((current) => ({ ...current, template, sections: mergeTemplate(current.sections, template, current.locale) }));
  }

  return (
    <div role="group" aria-label={t("look.template")}>
      <p className="mb-1.5 text-[15px] font-medium text-soft">{t("look.template")}</p>
      <div className="grid grid-cols-3 gap-2">
        {pageTemplates.map((template) => {
          const chosen = template === draft.template;

          return (
            <div key={template} className={cardClass(chosen)}>
              <PageThumbnail page={samplePage(template, defaultTheme(template), draft.locale)} messages={messages} />
              <CardName selected={chosen}>{t(`templates.names.${template}`)}</CardName>
              {/* Over the small page, not around it: the page has buttons of its own. */}
              <button
                type="button"
                aria-pressed={chosen}
                aria-label={t(`templates.names.${template}`)}
                onClick={() => choose(template)}
                className="absolute inset-0 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              />
            </div>
          );
        })}
      </div>
      <p className="mt-1.5 text-[15px] text-muted">{t("look.templateHint")}</p>
    </div>
  );
}

function Themes({ theme, onChange }: { theme: PageTheme; onChange: (theme: PageTheme) => void }) {
  const t = useTranslations("shop.pages.look");

  return (
    <div role="group" aria-label={t("theme")}>
      <p className="mb-1.5 text-[15px] font-medium text-soft">{t("theme")}</p>
      <div className="grid grid-cols-3 gap-2">
        {pageThemes.map((name) => {
          const colors = pageThemeColors[name];

          return (
            <button key={name} type="button" aria-pressed={name === theme} onClick={() => onChange(name)} className={cardClass(name === theme)}>
              <span className="flex h-13 items-center justify-center gap-1.5 rounded-xl border border-black/10" style={{ background: colors.background }}>
                {[colors.ink, colors.accent, colors.soft].map((color, index) => (
                  <span key={index} className="h-5 w-5 rounded-full" style={{ background: color }} />
                ))}
              </span>
              <CardName selected={name === theme}>{t(`themes.${name}`)}</CardName>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function LookGroup(props: GroupProps & { messages: MessagesByLocale }) {
  const t = useTranslations("shop.pages.look");
  const { draft, change } = props;

  return (
    <>
      <Templates {...props} />
      <Themes theme={draft.theme} onChange={(theme) => change((current) => ({ ...current, theme }))} />
      <div role="group" aria-label={t("accent")}>
        <p className="mb-1.5 text-[15px] font-medium text-soft">{t("accent")}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={draft.accent === null}
            onClick={() => change((current) => ({ ...current, accent: null }))}
            className={chipClass(draft.accent === null)}
          >
            {t("themeAccent")}
          </button>
          <label className={`${chipClass(draft.accent !== null)} cursor-pointer focus-within:ring-2 focus-within:ring-accent/40`}>
            <input
              type="color"
              value={draft.accent ?? pageThemeColors[draft.theme].accent}
              onChange={(event) => change((current) => ({ ...current, accent: event.target.value }))}
              className="h-7 w-7 shrink-0 cursor-pointer rounded-full border-0 bg-transparent p-0"
            />
            {t("ownAccent")}
          </label>
        </div>
      </div>
    </>
  );
}
