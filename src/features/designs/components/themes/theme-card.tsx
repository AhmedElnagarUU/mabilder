import { memo } from "react";
import { useTranslations } from "next-intl";
import type { BestReason } from "@/features/stores/best-styles";
import { readyDesigns } from "@/features/stores/ready-designs";
import type { StoreStyle } from "@/features/stores/types";
import { buttonClass } from "@/shared/ui/button";
import { PHONE_PICTURE, ThemePicture } from "./theme-picture";

export type ThemeAction = "preview" | "use";

type Props = {
  style: StoreStyle;
  reason?: BestReason;
  inUse: boolean;
  shown: boolean;
  onAct: (action: ThemeAction, style: StoreStyle) => void;
};

// Hidden instead of removed by a filter: a picture that is loaded stays loaded.
export const ThemeCard = memo(function ThemeCard({ style, reason, inUse, shown, onAct }: Props) {
  const t = useTranslations("shop.themes");
  const styles = useTranslations("shop.styles");
  const name = styles(`${style}.name`);

  return (
    <li hidden={!shown} className={shown ? "flex min-w-0 flex-col" : undefined}>
      <button
        type="button"
        aria-label={t("previewOf", { name })}
        onClick={() => onAct("preview", style)}
        className="rounded-2xl outline-none transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent"
      >
        <ThemePicture choice={style} size={PHONE_PICTURE} background={readyDesigns[style].design.palette.background} />
      </button>
      <h3 className="mt-3 text-base font-medium text-ink">{name}</h3>
      <p className="mt-1 text-[14px] leading-snug text-muted">{styles(`${style}.description`)}</p>
      {reason ? <p className="mt-1 text-[14px] leading-snug text-accent">{styles(`reasons.${reason}`)}</p> : null}
      <div className="mt-auto flex flex-wrap gap-2 pt-3">
        <button type="button" aria-label={t("previewOf", { name })} onClick={() => onAct("preview", style)} className={buttonClass("secondary", "md", "min-h-11 flex-1 px-2!")}>
          {t("preview")}
        </button>
        {inUse ? (
          <span className="grid min-h-11 flex-1 place-items-center text-center text-[14px] text-ok">{t("inUse")}</span>
        ) : (
          <button type="button" aria-label={t("useNamed", { name })} onClick={() => onAct("use", style)} className={buttonClass("accent", "md", "min-h-11 flex-1 px-2!")}>
            {t("use")}
          </button>
        )}
      </div>
    </li>
  );
});
