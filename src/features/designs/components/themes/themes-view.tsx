"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ErrorMessage } from "@/features/shop/components/error-message";
import { chipClass, quietButton, secondaryButton } from "@/features/shop/components/styles";
import { useSmallCover } from "@/features/shop/components/use-small-cover";
import { groupStyles } from "@/features/stores/best-styles";
import { offeredStyles, type Store, type StoreStyle } from "@/features/stores/types";
import { Link } from "@/shared/i18n/navigation";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { themeFilters, themeTone, type Applied, type ThemeFilter } from "../../theme-choice";
import { ThemeCard } from "./theme-card";
import { ThemeInUse } from "./theme-in-use";
import { useApplyTheme } from "./use-apply-theme";
import { useFreshOnReturn } from "./use-fresh-on-return";

type Props = {
  store: Pick<Store, "style" | "category" | "coverUrl"> & { designName: string | null };
  // A theme that was just used from its review.
  used: Applied | null;
};

function AppliedNotice({ applied, busy, onGoBack }: { applied: Applied; busy: boolean; onGoBack: (beforeId: string) => void }) {
  const t = useTranslations("shop.themes");
  const styles = useTranslations("shop.styles");
  const { style, beforeId } = applied;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-ok/30 bg-ok/10 p-4">
      <p className="text-base text-ok">{style ? t("done", { name: styles(`${style}.name`) }) : t("wentBack")}</p>
      {beforeId ? (
        <button type="button" disabled={busy} onClick={() => onGoBack(beforeId)} className={secondaryButton}>
          {t("goBack")}
        </button>
      ) : null}
    </div>
  );
}

function Filters({ value, onChange }: { value: ThemeFilter; onChange: (filter: ThemeFilter) => void }) {
  const t = useTranslations("shop.themes.filters");

  return (
    <div role="group" aria-label={t("label")} className="flex flex-wrap gap-2">
      {themeFilters.map((filter) => (
        <button key={filter} type="button" aria-pressed={value === filter} onClick={() => onChange(filter)} className={chipClass(value === filter)}>
          {t(filter, { count: offeredStyles.length })}
        </button>
      ))}
    </div>
  );
}

export function ThemesView({ store, used }: Props) {
  const t = useTranslations("shop.themes");
  const styles = useTranslations("shop.styles");
  const { busy, failure, applied, apply, goBack } = useApplyTheme(used);
  useFreshOnReturn();
  const newsBox = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<ThemeFilter>("all");
  const [asked, setAsked] = useState<StoreStyle | null>(null);
  const categories = useTranslations("shop.categories");
  const smallCover = useSmallCover(store.coverUrl);
  const isShown = (style: StoreStyle) => filter === "all" || themeTone(style) === filter;
  const { fitting, others } = groupStyles(store.category);
  const groups = [
    { title: t("goodFor", { name: categories(store.category) }), hint: "fitting", styles: fitting.filter(isShown) },
    { title: t("others"), hint: "othersHint", styles: others.filter(isShown) },
  ] as const;
  const isInUse = (style: StoreStyle) => store.designName === null && store.style === style;
  // Not told any more when the store got another look since, in another tab.
  const news = applied && (applied.style === null || isInUse(applied.style)) ? applied : null;

  // What happened is told at the top of the page. A closing dialog gives the focus, and the scroll, back to the button
  // that opened it, so this comes after it.
  useEffect(() => {
    if ((news || failure) && !asked) {
      newsBox.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [news, failure, asked]);

  async function finish(work: Promise<unknown>): Promise<void> {
    await work;
    setAsked(null);
  }

  return (
    <div className="space-y-6">
      <div ref={newsBox} tabIndex={-1} aria-live="polite" className="outline-none empty:hidden">
        <ErrorMessage code={failure} />
        {news ? <AppliedNotice applied={news} busy={busy} onGoBack={(beforeId) => void finish(goBack(beforeId))} /> : null}
      </div>

      <ThemeInUse key={`${store.style} ${store.designName}`} style={store.style} designName={store.designName} />

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-medium text-ink">{t("choose")}</h2>
          <p className="mt-1 text-[15px] text-muted">{t("chooseHint")}</p>
        </div>
        <Filters value={filter} onChange={setFilter} />
        {smallCover ? (
          <p role="status" className="rounded-xl border border-warn/30 bg-warn-soft p-3 text-[15px] text-warn">{styles("smallCover")}</p>
        ) : null}
      </section>

      {groups.map(({ title, hint, styles: shown }) =>
        shown.length > 0 ? (
          <section key={title}>
            <h2 className="text-lg font-medium text-ink">{title}</h2>
            <p className="mt-1 text-[15px] text-muted">{t(hint, { count: shown.length })}</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
              {shown.map((style) => (
                <ThemeCard key={style} style={style} inUse={isInUse(style)} onUse={() => setAsked(style)} />
              ))}
            </ul>
          </section>
        ) : null,
      )}

      <Link href="/shop/designs" className={quietButton}>
        {t("earlier")}
      </Link>

      {asked ? (
        <ConfirmDialog
          title={t("askTitle", { name: styles(`${asked}.name`) })}
          description={t("askBody")}
          confirmLabel={t("useTheme")}
          cancelLabel={t("cancel")}
          onConfirm={() => void finish(apply(asked))}
          onCancel={() => setAsked(null)}
          busy={busy}
        />
      ) : null}
    </div>
  );
}
