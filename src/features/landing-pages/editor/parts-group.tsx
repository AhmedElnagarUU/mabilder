"use client";

import { useTranslations } from "next-intl";
import { chipClass } from "@/features/shop/components/styles";
import { Icon } from "@/shared/ui/icon";
import type { PageSection, PageSectionType } from "../types";
import { Spot } from "./group-panel";
import type { GroupProps } from "./group-props";
import { SectionFields } from "./section-fields";
import { absentTypes, addSection, canMove, moveSection, patchSection } from "./sections";

const iconButton =
  "grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line text-soft outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-30";

type PartProps = {
  section: PageSection;
  open: boolean;
  error?: string;
  canUp: boolean;
  canDown: boolean;
  onToggle: () => void;
  onMove: (step: -1 | 1) => void;
  onChange: (changes: object) => void;
};

function Part({ section, open, error, canUp, canDown, onToggle, onMove, onChange }: PartProps) {
  const t = useTranslations("shop.pages.parts");
  const name = t(`names.${section.type}`);
  const canHide = "hidden" in section;
  const hidden = canHide && section.hidden;

  return (
    <li className="border-t border-line-soft py-2 first:border-t-0">
      <Spot field={`sections.${section.type}`}>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-expanded={open}
            onClick={onToggle}
            className="flex min-h-12 min-w-32 flex-1 items-center gap-2 rounded-lg text-start text-base text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <Icon name="chevron" className={`h-4 w-4 shrink-0 text-muted ${open ? "" : "-rotate-90 rtl:rotate-90"}`} />
            <span className={`min-w-0 ${hidden ? "text-muted" : ""}`}>
              {name}
              {hidden ? <span className="block text-[13px]">{t("hidden")}</span> : null}
            </span>
          </button>
          {section.type === "hero" ? (
            <span className="text-[13px] text-muted">{t("alwaysFirst")}</span>
          ) : (
            <>
              <button type="button" aria-label={t("up", { name })} disabled={!canUp} onClick={() => onMove(-1)} className={iconButton}>
                <Icon name="chevron" className="h-4 w-4 rotate-180" />
              </button>
              <button type="button" aria-label={t("down", { name })} disabled={!canDown} onClick={() => onMove(1)} className={iconButton}>
                <Icon name="chevron" className="h-4 w-4" />
              </button>
            </>
          )}
          {canHide ? (
            <button
              type="button"
              role="switch"
              aria-checked={!hidden}
              aria-label={t("show", { name })}
              onClick={() => onChange({ hidden: !hidden })}
              className="grid h-11 w-13 shrink-0 place-items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              <span aria-hidden className={`flex h-7 w-12 rounded-full p-1 ${hidden ? "justify-start bg-white/15" : "justify-end bg-accent"}`}>
                <span className="h-5 w-5 rounded-full bg-white shadow" />
              </span>
            </button>
          ) : null}
        </div>
        {error ? <p role="alert" className="text-[15px] text-danger">{error}</p> : null}
        {open ? (
          <div className="space-y-4 pt-2 pb-3">
            <SectionFields section={section} onChange={onChange} />
          </div>
        ) : null}
      </Spot>
    </li>
  );
}

export function PartsGroup({
  draft, change, errorOf, openPart, onOpenPart,
}: GroupProps & { openPart: PageSectionType | null; onOpenPart: (type: PageSectionType | null) => void }) {
  const t = useTranslations("shop.pages.parts");
  const { sections } = draft;
  const absent = absentTypes(sections);

  function changeSections(update: (sections: PageSection[]) => PageSection[]): void {
    change((current) => ({ ...current, sections: update(current.sections) }));
  }

  return (
    <>
      <p className="text-[15px] text-muted">{t("hint")}</p>
      <ul>
        {sections.map((section, index) => (
          <Part
            key={section.type}
            section={section}
            open={openPart === section.type}
            error={errorOf(`sections.${section.type}`)}
            canUp={canMove(sections, index, -1)}
            canDown={canMove(sections, index, 1)}
            onToggle={() => onOpenPart(openPart === section.type ? null : section.type)}
            onMove={(step) => changeSections((current) => moveSection(current, index, step))}
            onChange={(changes) => changeSections((current) => patchSection(current, section.type, changes))}
          />
        ))}
      </ul>
      {absent.length > 0 ? (
        <div role="group" aria-label={t("add")}>
          <p className="mb-2 text-[15px] font-medium text-soft">{t("add")}</p>
          <div className="flex flex-wrap gap-2">
            {absent.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  changeSections((current) => addSection(current, type));
                  onOpenPart(type);
                }}
                className={chipClass(false)}
              >
                <Icon name="plus" className="h-4 w-4" />
                {t(`names.${type}`)}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
