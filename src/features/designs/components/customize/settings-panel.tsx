"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/shared/ui/icon";

// The open settings: over the bottom of the store on phones, next to it on computers.
export function SettingsPanel({
  ref, title, hint, tabs, back, tall, onDone, children,
}: {
  ref: RefObject<HTMLElement | null>;
  title: string;
  hint?: string;
  // The two lists show their tabs here, every other screen the way back to its list and its name.
  tabs?: ReactNode;
  back: { label: string; onClick: () => void };
  // More room on a phone, for what is chosen without looking at the store.
  tall: boolean;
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
      className={`absolute inset-x-0 bottom-0 z-20 flex flex-col rounded-t-3xl border-t border-line bg-surface shadow-[0_-16px_48px_rgba(0,0,0,0.55)] lg:static lg:max-h-none lg:min-h-0 lg:rounded-none lg:border-0 lg:shadow-none ${tall ? "max-h-[80%]" : "max-h-[54%]"}`}
    >
      <span aria-hidden className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-white/20 lg:hidden" />
      <header className="flex shrink-0 items-center gap-2.5 px-4 pt-2 pb-3 lg:pt-4">
        {tabs ?? (
          <>
            <button type="button" onClick={back.onClick} className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-line ps-3 pe-4 text-[15px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent/40">
              <Icon name="chevron" className="h-4 w-4 rotate-90 rtl:-rotate-90" />
              {back.label}
            </button>
            <h2 className="min-w-0 flex-1 text-[17px] leading-tight font-medium break-words text-ink">{title}</h2>
          </>
        )}
        <button type="button" onClick={onDone} className="min-h-11 shrink-0 px-1 text-base font-medium text-accent lg:hidden">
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
