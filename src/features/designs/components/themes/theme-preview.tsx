"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { chipClass } from "@/features/shop/components/styles";
import type { StoreStyle } from "@/features/stores/types";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { StoreFrame, type Device } from "../customize/store-frame";
import { useWide } from "../customize/use-wide";
import { themeExamplePath, themePreviewPath } from "../../theme-choice";

const views = ["example", "mine"] as const;

const round = "grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-soft outline-none focus-visible:ring-2 focus-visible:ring-accent/40";

// The next or the previous theme, round and round.
function Steps({ styles, style, onShow }: { styles: StoreStyle[]; style: StoreStyle; onShow: (style: StoreStyle) => void }) {
  const t = useTranslations("shop.themes");
  const place = styles.indexOf(style);
  const show = (step: number) => onShow(styles[(place + step + styles.length) % styles.length]);

  return (
    <>
      <button type="button" aria-label={t("previous")} title={t("previous")} onClick={() => show(-1)} className={round}>
        <Icon name="arrow" className="h-5 w-5 rotate-180 rtl:rotate-0" />
      </button>
      <span className="text-[15px] text-muted tabular-nums">{t("place", { place: place + 1, count: styles.length })}</span>
      <button type="button" aria-label={t("next")} title={t("next")} onClick={() => show(1)} className={round}>
        <Icon name="arrow" className="h-5 w-5 rtl:rotate-180" />
      </button>
    </>
  );
}

function Views({ value, onChange }: { value: (typeof views)[number]; onChange: (view: (typeof views)[number]) => void }) {
  const t = useTranslations("shop.themes.view");

  return (
    <div role="group" aria-label={t("label")} className="flex gap-2">
      {views.map((view) => (
        <button key={view} type="button" aria-pressed={value === view} onClick={() => onChange(view)} className={`${chipClass(value === view)} flex-1`}>
          {t(view)}
        </button>
      ))}
    </div>
  );
}

// The whole store in one theme, over the page. The browser's own dialog keeps the focus inside and closes on Escape.
export function ThemePreview({
  styles, style, inUse, onShow, onUse, onClose, children,
}: {
  styles: StoreStyle[];
  style: StoreStyle;
  inUse: boolean;
  onShow: (style: StoreStyle) => void;
  onUse: () => void;
  onClose: () => void;
  // The question before a theme is used, which must be inside the dialog to be on top of it.
  children: ReactNode;
}) {
  const t = useTranslations("shop.themes");
  const names = useTranslations("shop.styles");
  const devices = useTranslations("shop.customize.device");
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [device, setDevice] = useState<Device>("computer");
  const [view, setView] = useState<(typeof views)[number]>("example");
  const locale = useLocale() === "ar" ? "ar" : "en";
  const wide = useWide();
  const name = names(`${style}.name`);

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();

    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={t("previewOf", { name })}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-canvas text-ink"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center gap-3 border-b border-line bg-surface px-3 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 lg:px-5">
          <button type="button" aria-label={t("back")} onClick={onClose} className={`${round} lg:flex lg:w-auto lg:items-center lg:gap-2 lg:px-4`}>
            <Icon name="arrow" className="h-5 w-5 rotate-180 rtl:rotate-0" />
            <span className="hidden text-[15px] lg:inline">{t("back")}</span>
          </button>
          <div className="min-w-0 flex-1" aria-live="polite">
            <h2 className="truncate text-base font-medium">{name}</h2>
            <p className="truncate text-[13px] text-muted lg:hidden">{t(view === "example" ? "exampleShort" : "onlyYouShort")}</p>
            <p className="hidden truncate text-[14px] text-muted lg:block">{t(view === "example" ? "exampleLong" : "onlyYou")}</p>
          </div>
          <div className="hidden lg:block">
            <Views value={view} onChange={setView} />
          </div>
          <div role="group" aria-label={devices("label")} className="hidden gap-2 lg:flex">
            {(["computer", "phone"] as const).map((option) => (
              <button key={option} type="button" aria-pressed={device === option} onClick={() => setDevice(option)} className={chipClass(device === option)}>
                {devices(option)}
              </button>
            ))}
          </div>
          <div className="hidden items-center gap-2 lg:flex">
            <Steps styles={styles} style={style} onShow={onShow} />
          </div>
          {inUse ? (
            <span className="shrink-0 px-2 text-[15px] text-ok">{t("inUse")}</span>
          ) : (
            <button type="button" onClick={onUse} className={buttonClass("accent", "md", "min-h-11 shrink-0 px-5! text-base!")}>
              <span className="lg:hidden">{t("useShort")}</span>
              <span className="hidden lg:inline">{t("useTheme")}</span>
            </button>
          )}
        </header>
        <div className="border-b border-line bg-surface px-3 py-2 lg:hidden">
          <Views value={view} onChange={setView} />
        </div>
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <StoreFrame
            key={`${style} ${view}`}
            frame={frame}
            path={view === "example" ? themeExamplePath(style, locale) : themePreviewPath(style)}
            device={device} wide={wide} />
        </div>
        <div className="flex items-center justify-between border-t border-line bg-surface px-4 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] lg:hidden">
          <Steps styles={styles} style={style} onShow={onShow} />
        </div>
      </div>
      {children}
    </dialog>
  );
}
