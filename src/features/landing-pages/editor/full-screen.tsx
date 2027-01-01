"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/shared/ui/icon";

// The browser's own dialog keeps the focus inside and closes on Escape.
export function FullScreen({ title, action, onClose, children }: { title: string; action: ReactNode; onClose: () => void; children: ReactNode }) {
  const t = useTranslations("shop.common");
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();

    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-canvas text-ink"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center gap-3 border-b border-line px-4 py-2">
          <button
            type="button"
            aria-label={t("close")}
            onClick={onClose}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-soft outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <Icon name="plus" className="h-5 w-5 rotate-45" />
          </button>
          <h2 className="min-w-0 flex-1 truncate text-base font-medium">{title}</h2>
          {action}
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[430px]">{children}</div>
        </div>
      </div>
    </dialog>
  );
}
