import { useTranslations } from "next-intl";
import { ExampleLabel, StylePreview } from "@/features/shop/components/style-preview";
import type { StoreStyle } from "@/features/stores/types";
import { buttonClass } from "@/shared/ui/button";

type Props = { style: StoreStyle; inUse: boolean; onPreview: () => void; onUse: () => void };

export function ThemeCard({ style, inUse, onPreview, onUse }: Props) {
  const t = useTranslations("shop.themes");
  const styles = useTranslations("shop.styles");
  const name = styles(`${style}.name`);

  return (
    <li className="flex min-w-0 flex-col">
      <button
        type="button"
        aria-label={t("previewOf", { name })}
        onClick={onPreview}
        className="rounded-2xl outline-none transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent"
      >
        <StylePreview style={style} />
      </button>
      <h3 className="mt-3 text-base font-medium text-ink">{name}</h3>
      <ExampleLabel style={style} className="mt-1 text-[14px]" />
      <div className="mt-auto flex flex-wrap gap-2 pt-3">
        <button type="button" aria-label={t("previewOf", { name })} onClick={onPreview} className={buttonClass("secondary", "md", "min-h-11 flex-1 px-2!")}>
          {t("preview")}
        </button>
        {inUse ? (
          <span className="grid min-h-11 flex-1 place-items-center text-center text-[14px] text-ok">{t("inUse")}</span>
        ) : (
          <button type="button" aria-label={t("useNamed", { name })} onClick={onUse} className={buttonClass("accent", "md", "min-h-11 flex-1 px-2!")}>
            {t("use")}
          </button>
        )}
      </div>
    </li>
  );
}
