"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ErrorMessage } from "@/features/shop/components/error-message";
import { chipClass, quietButton, secondaryButton } from "@/features/shop/components/styles";
import { useStoreFacts } from "@/features/shop/components/use-store-facts";
import type { Showcase } from "@/features/products/service";
import { isSmallCover } from "@/features/stores/best-styles";
import { offeredStyles, type Store, type StoreStyle } from "@/features/stores/types";
import { Link } from "@/shared/i18n/navigation";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { bestThemes, themeFilters, themeTone, type ThemeFilter } from "../../theme-choice";
import { ThemeCard, type ThemeAction } from "./theme-card";
import { ThemeInUse } from "./theme-in-use";
import { ThemePreview } from "./theme-preview";
import { useApplyTheme, type Applied } from "./use-apply-theme";

type Props = { store: Pick<Store, "style" | "category" | "coverUrl"> & { designName: string | null }; showcase: Showcase };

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

export function ThemesView({ store, showcase }: Props) {
  const t = useTranslations("shop.themes");
  const styles = useTranslations("shop.styles");
  const { busy, failure, applied, use, goBack } = useApplyTheme();
  const news = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<ThemeFilter>("best");
  const [previewed, setPreviewed] = useState<StoreStyle | null>(null);
  const [asked, setAsked] = useState<StoreStyle | null>(null);
  const facts = useStoreFacts(store.coverUrl ?? "", showcase);
  const best = useMemo(() => (facts ? bestThemes(store.category, facts) : []), [facts, store.category]);
  // The best ones stay first under every filter.
  const ordered = [...best.map(({ style }) => style), ...offeredStyles.filter((style) => !best.some((found) => found.style === style))];
  const isShown = (style: StoreStyle) =>
    filter === "all" || (filter === "best" ? best.some((found) => found.style === style) : themeTone(style) === filter);
  const isInUse = (style: StoreStyle) => store.designName === null && store.style === style;

  const act = useCallback((action: ThemeAction, style: StoreStyle) => {
    (action === "preview" ? setPreviewed : setAsked)(style);
  }, []);

  // What happened is told at the top of the page. A closing dialog gives the focus, and the scroll, back to the button
  // that opened it, so this comes after it.
  useEffect(() => {
    if ((applied || failure) && !asked && !previewed) {
      news.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [applied, failure, asked, previewed]);

  async function finish(work: Promise<void>): Promise<void> {
    await work;
    setAsked(null);
    setPreviewed(null);
  }

  const question = asked ? (
    <ConfirmDialog
      title={t("askTitle", { name: styles(`${asked}.name`) })}
      description={t("askBody")}
      confirmLabel={t("useTheme")}
      cancelLabel={t("cancel")}
      onConfirm={() => void finish(use(asked))}
      onCancel={() => setAsked(null)}
      busy={busy}
    />
  ) : null;

  return (
    <div className="space-y-6">
      <div ref={news} tabIndex={-1} aria-live="polite" className="outline-none empty:hidden">
        <ErrorMessage code={failure} />
        {applied ? <AppliedNotice applied={applied} busy={busy} onGoBack={(beforeId) => void finish(goBack(beforeId))} /> : null}
      </div>

      <ThemeInUse key={`${store.style} ${store.designName}`} style={store.style} designName={store.designName} />

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-medium text-ink">{t("choose")}</h2>
          <p className="mt-1 text-[15px] text-muted">{t("chooseHint")}</p>
        </div>
        <Filters value={filter} onChange={setFilter} />
        {facts && isSmallCover(facts.cover) ? (
          <p role="status" className="rounded-xl border border-warn/30 bg-warn-soft p-3 text-[15px] text-warn">{styles("smallCover")}</p>
        ) : null}
        {facts ? (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
            {ordered.map((style) => (
              <ThemeCard
                key={style}
                style={style}
                reason={best.find((found) => found.style === style)?.reason}
                inUse={isInUse(style)}
                shown={isShown(style)}
                onAct={act}
              />
            ))}
          </ul>
        ) : (
          <p role="status" className="text-[15px] text-muted">{styles("bestWait")}</p>
        )}
        {filter === "best" ? (
          <button type="button" onClick={() => setFilter("all")} className={`${secondaryButton} w-full`}>
            {t("showAll", { count: offeredStyles.length })}
          </button>
        ) : null}
      </section>

      <Link href="/shop/designs" className={quietButton}>
        {t("earlier")}
      </Link>

      {previewed ? (
        <ThemePreview
          styles={ordered.filter(isShown)}
          style={previewed}
          inUse={isInUse(previewed)}
          onShow={setPreviewed}
          onUse={() => setAsked(previewed)}
          onClose={() => (asked ? setAsked : setPreviewed)(null)}
        >
          {question}
        </ThemePreview>
      ) : (
        question
      )}
    </div>
  );
}
