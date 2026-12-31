"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Icon } from "@/shared/ui/icon";

// Opens from the side, over the page. The browser's own dialog keeps the focus inside and closes on Escape.
export function SidePanel({
  title,
  closeLabel,
  onClose,
  children,
}: {
  title: ReactNode;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  // Closed before it leaves the page, so that the focus goes back to what opened it.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();

    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="side-panel-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // Only a press on the dark area reaches the dialog itself.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="fixed inset-y-0 start-auto end-0 m-0 h-dvh max-h-none w-full max-w-md overflow-y-auto border-s border-line bg-surface text-base text-ink backdrop:bg-black/60"
    >
      <div className="min-h-full space-y-6 px-5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <header className="flex items-center justify-between gap-3">
          <h2 id="side-panel-title" className="flex min-w-0 items-center gap-3 text-lg font-medium">
            {title}
          </h2>
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-soft outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <Icon name="plus" className="h-5 w-5 rotate-45" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
