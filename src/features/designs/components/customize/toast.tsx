"use client";

import { useEffect } from "react";

export type ToastText = { text: string; action?: string; onAction?: () => void };

const SECONDS = 7;

export function Toast({ toast, onEnd }: { toast: ToastText; onEnd: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onEnd, SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [toast, onEnd]);

  return (
    <div role="status" className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-4 py-1.5 text-[15px] text-ink shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
      <span className="min-w-0 py-2 break-words">{toast.text}</span>
      {toast.action ? (
        <button
          type="button"
          onClick={() => {
            onEnd();
            toast.onAction?.();
          }}
          className="min-h-11 shrink-0 px-2 font-medium text-accent">
          {toast.action}
        </button>
      ) : null}
    </div>
  );
}
