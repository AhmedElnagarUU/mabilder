"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/shared/ui/icon";

// The settings of one tool: over the bottom of the store on phones, next to it on computers.
export function SettingsPanel({
  ref, title, hint, onBack, onDone, children,
}: {
  ref: RefObject<HTMLElement | null>;
  title: string;
  hint?: string;
  onBack?: () => void;
  onDone: () => void;
  children: ReactNode;
}) {
  const t = useTranslations("shop.customize");
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
  }, [title]);

  return (
    <section
      ref={ref}
      aria-label={title}
      onKeyDown={(event) => event.key === "Escape" && onDone()}
      className="absolute inset-x-0 bottom-0 z-20 flex max-h-[52%] flex-col rounded-t-3xl border-t border-line bg-surface shadow-[0_-16px_48px_rgba(0,0,0,0.55)] lg:static lg:max-h-none lg:min-h-0 lg:rounded-none lg:border-0 lg:shadow-none"
    >
      <span aria-hidden className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-white/20 lg:hidden" />
      <header className="flex shrink-0 items-center gap-2 px-4 pt-1 lg:pt-4">
        {onBack ? (
          <button type="button" onClick={onBack} aria-label={t("back")} className="-ms-2 grid h-11 w-9 place-items-center rounded-lg text-soft">
            <Icon name="chevron" className="h-5 w-5 rotate-90 rtl:-rotate-90" />
          </button>
        ) : null}
        <h2 className="min-w-0 flex-1 py-2 text-lg font-medium text-ink">{title}</h2>
        <button type="button" onClick={onDone} className="min-h-11 px-2 text-base font-medium text-accent lg:hidden">
          {t("done")}
        </button>
      </header>
      <div ref={body} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        {hint ? <p className="pb-3 text-[15px] text-muted">{hint}</p> : null}
        {children}
      </div>
    </section>
  );
}
