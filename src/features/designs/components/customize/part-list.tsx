"use client";

import { useTranslations } from "next-intl";
import type { PublicProduct } from "@/features/products/types";
import { MAX_DESIGN_SECTIONS, type DesignPalette, type DesignSection } from "@/features/stores/design";
import { Icon, type IconName } from "@/shared/ui/icon";
import { PartPicture } from "./part-picture";

export function isHidden(section: DesignSection): boolean {
  return "hidden" in section && section.hidden === true;
}

function Arrow({ up, label, disabled, onClick }: { up: boolean; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="grid h-11 w-9 place-items-center rounded-lg border border-line text-soft outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-30">
      <Icon name="chevron" className={`h-4 w-4 ${up ? "rotate-180" : ""}`} />
    </button>
  );
}

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className="grid h-11 w-12 shrink-0 place-items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent/40">
      <span aria-hidden className={`flex h-7 w-12 rounded-full p-1 ${checked ? "justify-end bg-accent" : "justify-start bg-white/15"}`}>
        <span className="h-5 w-5 rounded-full bg-white shadow" />
      </span>
    </button>
  );
}

function EndPicture({ icon }: { icon: IconName }) {
  return (
    <span className="grid h-13 w-13 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-soft">
      <Icon name={icon} className="h-5 w-5" />
    </span>
  );
}

type Props = {
  sections: DesignSection[];
  palette: DesignPalette;
  products: PublicProduct[];
  photo: string;
  samplePhoto: string;
  // The part that was just moved, and the parts that need the seller.
  marked: number | null;
  problems: number[];
  onOpenFirst: () => void;
  onOpen: (index: number) => void;
  onMove: (from: number, to: number) => void;
  onShow: (index: number, shown: boolean) => void;
  onAdd: () => void;
  infoShown: boolean;
  onShowInfo: (shown: boolean) => void;
  onOpenEnd: (page: "info" | "footer") => void;
};

export function PartList({ sections, palette, products, photo, samplePhoto, marked, problems, onOpenFirst, onOpen, onMove, onShow, onAdd, infoShown, onShowInfo, onOpenEnd }: Props) {
  const t = useTranslations("shop.customize.parts");
  const full = sections.length >= MAX_DESIGN_SECTIONS;
  const row = "flex min-h-[4.25rem] items-center gap-1.5 border-t border-line-soft py-2";

  return (
    <div className="space-y-3">
      <ul>
        <li className={row}>
          <button type="button" onClick={onOpenFirst} className="flex min-h-13 flex-1 items-center gap-3 text-start text-base text-ink">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" className="h-13 w-13 shrink-0 rounded-lg object-cover" />
            {t("first")}
          </button>
        </li>
        {sections.map((section, index) => {
          const name = t(`names.${section.type}`);
          const hidden = isHidden(section);

          return (
            <li key={index} className={`${row} ${index === marked ? "rounded-xl bg-accent/10" : ""}`}>
              <button type="button" onClick={() => onOpen(index)} className={`flex min-h-13 min-w-0 flex-1 items-center gap-3 text-start text-base ${hidden ? "text-muted" : "text-ink"}`}>
                <span className={`h-13 w-13 shrink-0 ${hidden ? "opacity-40" : ""}`}>
                  <PartPicture section={section} palette={palette} products={products} samplePhoto={samplePhoto} />
                </span>
                <span className="min-w-0 leading-snug break-words">
                  {name}
                  {problems.includes(index) ? <span className="block text-[13px] text-danger">{t("needsYou")}</span> : null}
                </span>
              </button>
              <Arrow up label={t("up", { name })} disabled={index === 0} onClick={() => onMove(index, index - 1)} />
              <Arrow up={false} label={t("down", { name })} disabled={index === sections.length - 1} onClick={() => onMove(index, index + 1)} />
              {section.type === "products" ? (
                <span className="w-12 shrink-0 text-center text-[13px] leading-tight text-muted">{t("always")}</span>
              ) : (
                <Switch label={t("show", { name })} checked={!hidden} onChange={(shown) => onShow(index, shown)} />
              )}
            </li>
          );
        })}
      </ul>
      {full ? (
        <p className="text-[15px] text-muted">{t("full", { max: MAX_DESIGN_SECTIONS })}</p>
      ) : (
        <button type="button" onClick={onAdd} className="flex min-h-13 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-accent/45 text-base font-medium text-accent">
          <Icon name="plus" className="h-4 w-4" />
          {t("add")}
        </button>
      )}
      <div>
        <p className="pb-1 text-[15px] text-muted">{t("end")}</p>
        <ul>
          <li className={row}>
            <button type="button" onClick={() => onOpenEnd("info")} className={`flex min-h-13 flex-1 items-center gap-3 text-start text-base ${infoShown ? "text-ink" : "text-muted"}`}>
              <EndPicture icon="truck" />
              {t("names.info")}
            </button>
            <Switch label={t("show", { name: t("names.info") })} checked={infoShown} onChange={onShowInfo} />
          </li>
          <li className={row}>
            <button type="button" onClick={() => onOpenEnd("footer")} className="flex min-h-13 flex-1 items-center gap-3 text-start text-base text-ink">
              <EndPicture icon="rows" />
              {t("names.footer")}
            </button>
            <span className="w-12 shrink-0 text-center text-[13px] leading-tight text-muted">{t("always")}</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
